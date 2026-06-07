package com.vipul.transit.service;
import java.net.URL;

import com.google.transit.realtime.GtfsRealtime.FeedMessage;

public class TransitService {
    
    public static void main(String[] args) throws Exception {

        String apiKey = "CvnUNgFPwgTAXzTWGA8wCeq37fjZBwSv";

        String url =
                "https://otd.delhi.gov.in/api/realtime/VehiclePositions.pb?key="
                        + apiKey;

        FeedMessage feed =
                FeedMessage.parseFrom(
                        new URL(url).openStream());

        System.out.println(
                "Total Entities = "
                        + feed.getEntityCount());

        feed.getEntityList()
                .stream()
                .limit(5)
                .forEach(entity -> {

                    if (entity.hasVehicle()) {

                        var vehicle = entity.getVehicle();

                        System.out.println(
                                "Vehicle ID : "
                                        + vehicle.getVehicle().getId());

                        System.out.println(
                                "Latitude : "
                                        + vehicle.getPosition().getLatitude());

                        System.out.println(
                                "Longitude : "
                                        + vehicle.getPosition().getLongitude());

                        System.out.println(
                                "Timestamp : "
                                        + vehicle.getTimestamp());

                        System.out.println(
                                "-------------");
                    }
                });
    }

}
