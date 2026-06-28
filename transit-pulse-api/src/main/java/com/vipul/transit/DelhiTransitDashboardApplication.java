package com.vipul.transit;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

import com.vipul.transit.config.UnsafeSslUtil;

@SpringBootApplication
@EnableScheduling
public class DelhiTransitDashboardApplication {

	public static void main(String[] args) {
		
		UnsafeSslUtil.disableSslVerification();

		SpringApplication.run(DelhiTransitDashboardApplication.class, args);
	}
}
// mvn spring-boot:run
// mvn spring-boot:run -Dspring-boot.run.profiles=local