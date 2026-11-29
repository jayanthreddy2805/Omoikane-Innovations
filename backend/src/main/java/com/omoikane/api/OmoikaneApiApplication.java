package com.omoikane.api;

import com.omoikane.api.common.config.OmoikaneRuntimeHints;
import java.nio.file.Files;
import java.nio.file.Path;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration;
import org.springframework.context.annotation.ImportRuntimeHints;

@SpringBootApplication(exclude = {UserDetailsServiceAutoConfiguration.class})
@ImportRuntimeHints(OmoikaneRuntimeHints.class)
public class OmoikaneApiApplication {

	public static void main(String[] args) {
		// Native images without an embedded JDK home need an explicit path to the OS CA truststore.
		if (System.getProperty("javax.net.ssl.trustStore") == null) {
			Path systemCacerts = Path.of("/etc/pki/java/cacerts");
			if (Files.isReadable(systemCacerts)) {
				System.setProperty("javax.net.ssl.trustStore", systemCacerts.toString());
			}
		}
		SpringApplication.run(OmoikaneApiApplication.class, args);
	}

}
