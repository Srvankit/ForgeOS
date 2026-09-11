package com.velorix.forgeos.support;

import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.testcontainers.containers.GenericContainer;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.utility.DockerImageName;

@Testcontainers(disabledWithoutDocker = true)
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
public abstract class AbstractIntegrationTest {

    @Container
    static final PostgreSQLContainer<?> POSTGRES = new PostgreSQLContainer<>("postgres:16-alpine")
            .withDatabaseName("forgeos")
            .withUsername("forgeos")
            .withPassword("forgeos");

    @Container
    static final GenericContainer<?> REDIS = new GenericContainer<>(DockerImageName.parse("redis:7-alpine"))
            .withExposedPorts(6379);

    @LocalServerPort
    protected int port;

    @DynamicPropertySource
    static void registerProperties(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", () -> {
            try {
                return POSTGRES.isRunning()
                        ? POSTGRES.getJdbcUrl()
                        : "jdbc:h2:mem:forgeos_test;MODE=PostgreSQL;DATABASE_TO_LOWER=TRUE;DB_CLOSE_DELAY=-1";
            } catch (Exception e) {
                return "jdbc:h2:mem:forgeos_test;MODE=PostgreSQL;DATABASE_TO_LOWER=TRUE;DB_CLOSE_DELAY=-1";
            }
        });
        registry.add("spring.datasource.username", () -> {
            try {
                return POSTGRES.isRunning() ? POSTGRES.getUsername() : "sa";
            } catch (Exception e) {
                return "sa";
            }
        });
        registry.add("spring.datasource.password", () -> {
            try {
                return POSTGRES.isRunning() ? POSTGRES.getPassword() : "";
            } catch (Exception e) {
                return "";
            }
        });
        registry.add("spring.data.redis.host", () -> {
            try {
                return REDIS.isRunning() ? REDIS.getHost() : "localhost";
            } catch (Exception e) {
                return "localhost";
            }
        });
        registry.add("spring.data.redis.port", () -> {
            try {
                return REDIS.isRunning() ? REDIS.getMappedPort(6379) : 6379;
            } catch (Exception e) {
                return 6379;
            }
        });
        registry.add("forgeos.redis.enabled", () -> {
            try {
                return REDIS.isRunning();
            } catch (Exception e) {
                return false;
            }
        });
        registry.add("forgeos.security.jwt.secret", () -> "test-only-jwt-secret-key-32bytes!!");
    }

    protected String url(String path) {
        return "http://localhost:" + port + path;
    }
}
