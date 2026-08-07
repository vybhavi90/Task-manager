package com.taskmanager.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.servers.Server;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI taskManagerOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("Task Manager API")
                        .description("REST API for managing tasks — create, read, update, and delete tasks with status tracking.")
                        .version("1.0.0")
                        .contact(new Contact()
                                .name("Task Manager")
                                .email("v.horatti.subbegowda@accenture.com")))
                .servers(List.of(
                        new Server().url("http://localhost:8080").description("Local development server")));
    }
}
