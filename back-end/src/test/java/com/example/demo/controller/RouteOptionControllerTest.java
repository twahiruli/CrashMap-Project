package com.example.demo.controller;

import com.example.demo.model.Location;
import com.example.demo.model.RouteOption;
import com.example.demo.service.RouteService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(RouteOptionController.class)
class RouteOptionControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private RouteService routeService;

    @Test
    void locationsEndpointWorks() throws Exception {
        List<Location> locations = List.of(
                new Location(1L, "Camden", 51.5417, -0.1430, "borough"),
                new Location(2L, "Westminster", 51.4975, -0.1357, "borough")
        );
        when(routeService.getAllLocations()).thenReturn(locations);

        mockMvc.perform(get("/api/routes/locations").accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value("Camden"))
                .andExpect(jsonPath("$[1].name").value("Westminster"));
    }

    @Test
    void routesEndpointWorks() throws Exception {
        RouteOption route = new RouteOption();
        route.setMode("bus");
        route.setRouteSummary("bus + walking");
        route.setEstimatedDurationMinutes(25);
        route.setFootTrafficLevel("Medium");
        when(routeService.locationsExist("Camden", "Westminster")).thenReturn(true);
        when(routeService.getRoutes("Camden", "Westminster", "bus")).thenReturn(List.of(route));

        mockMvc.perform(get("/api/routes")
                        .param("from", "Camden")
                        .param("to", "Westminster")
                        .param("mode", "bus")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].mode").value("bus"))
                .andExpect(jsonPath("$[0].footTrafficLevel").value("Medium"));

        verify(routeService).getRoutes("Camden", "Westminster", "bus");
    }

    @Test
    void routesNeedsToParam() throws Exception {
        mockMvc.perform(get("/api/routes")
                        .param("from", "Camden")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isBadRequest());
    }

    @Test
    void routesRejectsBlankParameters() throws Exception {
        mockMvc.perform(get("/api/routes")
                        .param("from", "")
                        .param("to", "")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(routeService);
    }

    @Test
    void routesRejectsUnknownLocations() throws Exception {
        when(routeService.locationsExist("InvalidPlace", "InvalidPlace")).thenReturn(false);

        mockMvc.perform(get("/api/routes")
                        .param("from", "InvalidPlace")
                        .param("to", "InvalidPlace")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isBadRequest());
    }
}
