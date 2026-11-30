# Image du microservice conference-service (JAR produit par `mvn clean package`).
FROM eclipse-temurin:17-jre-alpine

ARG JAR_FILE
WORKDIR /app
RUN addgroup -S app && adduser -S app -G app
COPY ${JAR_FILE} /app/app.jar
RUN chown -R app:app /app
USER app

EXPOSE 8082
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "-jar", "/app/app.jar"]
