package com.example.demo.controller;

import com.example.demo.model.Location;
import com.example.demo.service.LocationService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(LocationController.class)
class LocationControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private LocationService locationService;

    @Test
    void getLocationsWorks() throws Exception {
        when(locationService.getAllLocations()).thenReturn(List.of(
                new Location(1L, "Camden", 51.5417, -0.1430, "borough")
        ));

        mockMvc.perform(get("/api/locations").accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value("Camden"));
    }

    @Test
    void getLocationByIdWorks() throws Exception {
        when(locationService.getLocation(1L))
                .thenReturn(new Location(1L, "Camden", 51.5417, -0.1430, "borough"));

        mockMvc.perform(get("/api/locations/1").accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.name").value("Camden"));
    }

    @Test
    void createLocationWorks() throws Exception {
        when(locationService.createLocation(org.mockito.ArgumentMatchers.any(Location.class)))
                .thenReturn(new Location(40L, "Test Borough", 51.5, -0.12, "borough"));

        mockMvc.perform(post("/api/locations")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "id": 40,
                                  "name": "Test Borough",
                                  "latitude": 51.5,
                                  "longitude": -0.12,
                                  "type": "borough"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(40))
                .andExpect(jsonPath("$.name").value("Test Borough"));
    }

    @Test
    void updateLocationWorks() throws Exception {
        when(locationService.updateLocation(org.mockito.ArgumentMatchers.eq(1L), org.mockito.ArgumentMatchers.any(Location.class)))
                .thenReturn(new Location(1L, "Updated Camden", 51.5417, -0.1430, "borough"));

        mockMvc.perform(put("/api/locations/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "id": 999,
                                  "name": "Updated Camden",
                                  "latitude": 51.5417,
                                  "longitude": -0.1430,
                                  "type": "borough"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.name").value("Updated Camden"));
    }

    @Test
    void deleteLocationWorks() throws Exception {
        mockMvc.perform(delete("/api/locations/1"))
                .andExpect(status().isNoContent());

        verify(locationService).deleteLocation(1L);
    }
}
