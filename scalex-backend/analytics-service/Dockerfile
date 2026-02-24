FROM eclipse-temurin:17-jre-alpine
WORKDIR /app
COPY target/analytics-service-1.0.0.jar app.jar
EXPOSE 8003
ENTRYPOINT ["java","-jar","app.jar"]
