package com.vipul.transit;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class DelhiTransitDashboardApplication {

	public static void main(String[] args) {
		SpringApplication.run(DelhiTransitDashboardApplication.class, args);
	}

}
//mvn spring-boot:run