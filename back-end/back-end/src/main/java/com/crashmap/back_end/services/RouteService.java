package com.crashmap.back_end.services;


import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.crashmap.back_end.model.Location;
import com.crashmap.back_end.model.RouteOption;
import com.crashmap.back_end.repo.LocationRepository;
import com.crashmap.back_end.repo.RouteOptionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;

import java.time.LocalTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;

@Service
public class RouteService {

    // Reads the saved borough coordinates used to build TfL journey requests.
    private final LocationRepository locationRepository;
    // Stores generated route results for the selected start and end boroughs.
    private final RouteOptionRepository routeOptionRepository;
    // Calls the TfL journey planner endpoint over HTTP.
    private final RestTemplate restTemplate;
    // Parses the TfL JSON response into nodes we can map into RouteOption objects.
    private final ObjectMapper objectMapper;

    public RouteService(LocationRepository locationRepository, RouteOptionRepository routeOptionRepository) {
        this.locationRepository = locationRepository;
        this.routeOptionRepository = routeOptionRepository;
        this.restTemplate = new RestTemplate();
        this.objectMapper = new ObjectMapper();
    }

    public List<Location> getAllLocations() {
        return locationRepository.findAll();
    }

    public boolean locationsExist(String from, String to) {
        return locationRepository.findByNameIgnoreCase(from).isPresent()
                && locationRepository.findByNameIgnoreCase(to).isPresent();
    }

    @Transactional
    public List<RouteOption> getRoutes(String from, String to, String mode) {
        List<RouteOption> routeList = new ArrayList<>();
        Optional<Location> fromLocation = locationRepository.findByNameIgnoreCase(from);
        Optional<Location> toLocation = locationRepository.findByNameIgnoreCase(to);

        // If either borough is missing from the local database, we cannot build the TfL request.
        if (fromLocation.isEmpty() || toLocation.isEmpty()) {
            return List.of();
        }

        try {
            // TfL expects origin and destination as latitude,longitude coordinate pairs.
            String url = "https://api.tfl.gov.uk/Journey/JourneyResults/"
                    + fromLocation.get().getLatitude() + "," + fromLocation.get().getLongitude()
                    + "/to/"
                    + toLocation.get().getLatitude() + "," + toLocation.get().getLongitude()
                    + "?mode=tube,bus,walking";

            String response = restTemplate.getForObject(url, String.class);
            JsonNode root = objectMapper.readTree(response);
            JsonNode journeys = root.path("journeys");

            if (journeys.isArray()) {
                for (int i = 0; i < journeys.size(); i++) {
                    // Each TfL journey becomes one RouteOption shown in the frontend route panel.
                    RouteOption route = createRouteFromJourney(
                            journeys.get(i),
                            fromLocation.get(),
                            toLocation.get()
                    );

                    if (route != null) {
                        routeList.add(route);
                    }
                }
            }
        } catch (Exception error) {
            System.out.println("Error calling TfL API: " + error.getMessage());
        }

        routeList = removeDuplicates(routeList);
        sortRoutesByTime(routeList);

        // Replace older stored results for this borough pair with the newest TfL response.
        routeOptionRepository.deleteByStartLocationIdAndEndLocationId(
                fromLocation.get().getId(),
                toLocation.get().getId()
        );
        routeOptionRepository.saveAll(routeList);

        if (mode != null && !mode.isEmpty()) {
            return filterRoutesByMode(routeList, mode);
        }

        return routeList;
    }

    private List<RouteOption> filterRoutesByMode(List<RouteOption> routeList, String mode) {
        List<RouteOption> filteredRoutes = new ArrayList<>();

        // Lets the frontend show only one transport type when a mode filter is selected.
        for (RouteOption route : routeList) {
            if (route.getMode() != null && route.getMode().equalsIgnoreCase(mode)) {
                filteredRoutes.add(route);
            }
        }

        return filteredRoutes;
    }

    private RouteOption createRouteFromJourney(JsonNode journey, Location startLocation, Location endLocation) {
        JsonNode legs = journey.path("legs");

        if (!legs.isArray() || legs.size() == 0) {
            return null;
        }

        int duration = journey.path("duration").asInt();
        // We collect all modes first so the summary can show combinations like "bus + walking".
        Set<String> modes = new HashSet<>();

        for (int i = 0; i < legs.size(); i++) {
            String currentMode = legs.get(i).path("mode").path("name").asText().toLowerCase();
            modes.add(currentMode);
        }

        RouteOption route = new RouteOption();
        route.setStartLocation(startLocation);
        route.setEndLocation(endLocation);
        route.setMode(getMainMode(legs));
        route.setRouteSummary(buildRouteSummary(modes));
        route.setEstimatedDurationMinutes(duration);
        route.setSource("TfL API");
        route.setNotes(route.getRouteSummary());

        setAccessibility(route, route.getMode());
        return route;
    }

    private String getMainMode(JsonNode legs) {
        // Prefer the first non-walking mode so mixed journeys are labelled by the main transport type.
        for (int i = 0; i < legs.size(); i++) {
            String currentMode = legs.get(i).path("mode").path("name").asText().toLowerCase();

            if (!currentMode.equals("walking")) {
                return currentMode;
            }
        }

        return "walking";
    }

    private String buildRouteSummary(Set<String> modes) {
        StringBuilder summary = new StringBuilder();

        appendMode(summary, modes, "bus");
        appendMode(summary, modes, "tube");
        appendMode(summary, modes, "walking");

        if (summary.length() == 0) {
            return "other";
        }

        return summary.toString();
    }

    private void appendMode(StringBuilder summary, Set<String> modes, String mode) {
        if (!modes.contains(mode)) {
            return;
        }

        if (summary.length() > 0) {
            summary.append(" + ");
        }

        summary.append(mode);
    }

    private void setAccessibility(RouteOption route, String mode) {
        // These are simple rule-based accessibility values used by the frontend cards and filters.
        route.setFootTrafficLevel(getFootTrafficLevel());

        if ("tube".equals(mode)) {
            route.setStepFree(true);
            route.setWheelchairAccessible(true);
            route.setAccessibilityScore(4);
            route.setRampAvailable(true);
            route.setStaffAssistance(true);
            route.setAudioSupport(true);
            return;
        }

        if ("bus".equals(mode)) {
            route.setStepFree(true);
            route.setWheelchairAccessible(true);
            route.setAccessibilityScore(3);
            route.setRampAvailable(true);
            route.setStaffAssistance(false);
            route.setAudioSupport(true);
            return;
        }

        if ("walking".equals(mode)) {
            route.setStepFree(false);
            route.setWheelchairAccessible(false);
            route.setAccessibilityScore(2);
            route.setRampAvailable(false);
            route.setStaffAssistance(false);
            route.setAudioSupport(false);
            return;
        }

        route.setStepFree(false);
        route.setWheelchairAccessible(false);
        route.setAccessibilityScore(1);
        route.setRampAvailable(false);
        route.setStaffAssistance(false);
        route.setAudioSupport(false);
    }

    private String getFootTrafficLevel() {
        LocalTime now = LocalTime.now();

        // Peak commuter windows are treated as high foot-traffic for a rough real-time estimate.
        if ((now.isAfter(LocalTime.of(6, 59)) && now.isBefore(LocalTime.of(9, 1)))
                || (now.isAfter(LocalTime.of(16, 59)) && now.isBefore(LocalTime.of(19, 1)))) {
            return "High";
        }

        if (now.isAfter(LocalTime.of(9, 59)) && now.isBefore(LocalTime.of(15, 1))) {
            return "Medium";
        }

        return "Low";
    }

    private List<RouteOption> removeDuplicates(List<RouteOption> routes) {
        List<RouteOption> cleanedRoutes = new ArrayList<>();
        Set<String> seen = new HashSet<>();

        // Remove visually identical options so the frontend does not show repeated cards.
        for (RouteOption route : routes) {
            String key = route.getRouteSummary() + "-" + route.getEstimatedDurationMinutes();

            if (!seen.contains(key)) {
                seen.add(key);
                cleanedRoutes.add(route);
            }
        }

        return cleanedRoutes;
    }

    private void sortRoutesByTime(List<RouteOption> routes) {
        // Keep the quickest journey first so the UI can treat it as the best route.
        for (int i = 0; i < routes.size(); i++) {
            for (int j = i + 1; j < routes.size(); j++) {
                if (routes.get(j).getEstimatedDurationMinutes() < routes.get(i).getEstimatedDurationMinutes()) {
                    RouteOption temp = routes.get(i);
                    routes.set(i, routes.get(j));
                    routes.set(j, temp);
                }
            }
        }
    }
}
