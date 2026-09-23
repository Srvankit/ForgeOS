# Multi-stage build for ForgeOS Spring Boot Backend
FROM maven:3.9-eclipse-temurin-21-alpine AS build

WORKDIR /app

# Cache dependencies
COPY pom.xml ./
RUN mvn dependency:go-offline -B

# Compile and package application jar
COPY src ./src
RUN mvn package -DskipTests -B

# Minimal runtime image
FROM eclipse-temurin:21-jre-alpine AS runtime

WORKDIR /app

# Run as non-root user
RUN addgroup -S appgroup && adduser -S appuser -G appgroup
USER appuser

COPY --from=build /app/target/forgeos-backend-*.jar app.jar

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:8080/actuator/health || exit 1

ENTRYPOINT ["sh", "-c", "java -Djava.security.egd=file:/dev/./urandom -Dserver.port=${PORT:-8080} -XX:+UseG1GC -XX:+ExitOnOutOfMemoryError -jar app.jar"]
