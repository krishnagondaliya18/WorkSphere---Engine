# Stage 1: Build JAR inside container (Build context: backend/)
FROM maven:3.9-eclipse-temurin-17-alpine AS builder
WORKDIR /workspace

COPY pom.xml .
COPY api-gateway/pom.xml api-gateway/pom.xml
COPY auth-service/pom.xml auth-service/pom.xml
COPY organization-service/pom.xml organization-service/pom.xml
COPY employee-service/pom.xml employee-service/pom.xml
COPY project-task-service/pom.xml project-task-service/pom.xml
COPY work-management-service/pom.xml work-management-service/pom.xml
COPY notification-service/pom.xml notification-service/pom.xml
COPY recruitment-service/pom.xml recruitment-service/pom.xml
COPY analytics-audit-service/pom.xml analytics-audit-service/pom.xml

COPY work-management-service/src work-management-service/src
RUN mvn -B -pl work-management-service -am package -DskipTests

# Stage 2: Minimal JRE runtime
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app
RUN addgroup -S worksphere && adduser -S worksphere -G worksphere
COPY --from=builder /workspace/work-management-service/target/*.jar app.jar
RUN chown worksphere:worksphere app.jar
USER worksphere
EXPOSE 8085
ENTRYPOINT ["java", "-XX:+UseContainerSupport", "-XX:MaxRAMPercentage=75.0", "-jar", "app.jar"]
