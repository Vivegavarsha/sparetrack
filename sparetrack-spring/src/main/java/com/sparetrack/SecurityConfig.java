
package com.sparetrack;

import jakarta.servlet.DispatcherType;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http) throws Exception {

        http
            .csrf(csrf -> csrf.disable())

            .sessionManagement(session -> session
                .sessionCreationPolicy(
                    SessionCreationPolicy.STATELESS
                )
            )

            .authorizeHttpRequests(auth -> auth

                .dispatcherTypeMatchers(
                    DispatcherType.ERROR
                ).permitAll()

                .requestMatchers("/auth/me")
                    .authenticated()

                .requestMatchers("/student/**")
                    .hasRole("STUDENT")

                .requestMatchers("/dashboard/**")
                    .hasRole("ADMIN")

                .requestMatchers(
                    HttpMethod.GET, "/components"
                ).hasAnyRole("ADMIN", "STUDENT")

                .requestMatchers(
                    "/students", "/students/**"
                ).hasRole("ADMIN")

                .requestMatchers(
                    "/components", "/components/**"
                ).hasRole("ADMIN")

                .requestMatchers(
                    "/issues", "/issues/**"
                ).hasRole("ADMIN")

                .anyRequest().denyAll()
            )

            .httpBasic(Customizer.withDefaults());

        return http.build();
    }
}
