FROM eclipse-temurin:17-jre-alpine
WORKDIR /app
COPY target/rate-limiter-service-1.0.0.jar app.jar
EXPOSE 8002
ENTRYPOINT ["java","-jar","app.jar"]
