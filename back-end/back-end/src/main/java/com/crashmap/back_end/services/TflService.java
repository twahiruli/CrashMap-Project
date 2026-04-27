package com.crashmap.back_end.services;

import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

@Service
public class TflService {

    private final String BASE_URL = "https://api.tfl.gov.uk";
    private final RestTemplate restTemplate = new RestTemplate();

    public String getJourney(String from, String to) {
        String url = BASE_URL + "/Journey/JourneyResults/" + from + "/to/" + to;
        return restTemplate.getForObject(url, String.class);
    }
}
