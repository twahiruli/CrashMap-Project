package com.example.demo.service;

import com.example.demo.model.Location;
import com.example.demo.model.RouteOption;
import com.example.demo.repository.LocationRepository;
import com.example.demo.repository.RouteOptionRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class RouteServiceTest {

    private LocationRepository locationRepository;
    private RouteOptionRepository routeOptionRepository;
    private RouteService routeService;

    @BeforeEach
    void setUp() {
        locationRepository = mock(LocationRepository.class);
        routeOptionRepository = mock(RouteOptionRepository.class);
        routeService = new RouteService(locationRepository, routeOptionRepository);
    }

    @Test
    void getLocationsWorks() {
        List<Location> expectedLocations = List.of(
                new Location(1L, "Camden", 51.5417, -0.1430, "borough"),
                new Location(2L, "Westminster", 51.4975, -0.1357, "borough")
        );
        when(locationRepository.findAll()).thenReturn(expectedLocations);

        List<Location> result = routeService.getAllLocations();

        assertEquals(2, result.size());
        assertEquals("Camden", result.get(0).getName());
        verify(locationRepository).findAll();
    }

    @Test
    void missingFromLocationReturnsEmptyList() {
        when(locationRepository.findByNameIgnoreCase("Nowhere")).thenReturn(Optional.empty());
        when(locationRepository.findByNameIgnoreCase("Camden"))
                .thenReturn(Optional.of(new Location(1L, "Camden", 51.5417, -0.1430, "borough")));

        List<RouteOption> routes = routeService.getRoutes("Nowhere", "Camden", "bus");

        assertTrue(routes.isEmpty());
        verify(routeOptionRepository, never()).deleteByStartLocationIdAndEndLocationId(anyLong(), anyLong());
        verify(routeOptionRepository, never()).saveAll(anyList());
    }

    @Test
    void missingToLocationReturnsEmptyList() {
        when(locationRepository.findByNameIgnoreCase("Camden"))
                .thenReturn(Optional.of(new Location(1L, "Camden", 51.5417, -0.1430, "borough")));
        when(locationRepository.findByNameIgnoreCase("Nowhere")).thenReturn(Optional.empty());

        List<RouteOption> routes = routeService.getRoutes("Camden", "Nowhere", null);

        assertTrue(routes.isEmpty());
        verify(routeOptionRepository, never()).deleteByStartLocationIdAndEndLocationId(anyLong(), anyLong());
        verify(routeOptionRepository, never()).saveAll(anyList());
    }
}
