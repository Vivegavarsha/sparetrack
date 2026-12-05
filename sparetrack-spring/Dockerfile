# Step 1: build the jar
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml .
COPY src ./src
RUN mvn -B package -DskipTests

# Step 2: run it on a smaller image
FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /app/target/sparetrack.jar app.jar
USER 1000
ENTRYPOINT ["java", "-jar", "app.jar"]
