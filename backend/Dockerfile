FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /build
COPY pom.xml ./
COPY src ./src
RUN mvn --batch-mode --no-transfer-progress -DskipTests package
# Resolve nested JARs at build time so every cold start can load classes directly.
RUN java -Djarmode=tools -jar target/api-0.0.1-SNAPSHOT.jar extract --destination /build/runtime --application-filename app.jar

FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build --chown=10001:10001 /build/runtime/ /app/
# Generate an offline AppCDS archive (matching the 512 MiB Render Free container defaults)
# without requiring a build-time database connection; runtime validation and conditionals remain unchanged.
RUN java -XX:TieredStopAtLevel=1 -XX:+UseSerialGC -Xms64m -XX:MaxRAM=512m \
      -XX:DumpLoadedClassList=/tmp/classes.lst \
      -Dspring.context.exit=onRefresh \
      -Dspring.profiles.active=prod \
      -DDATABASE_URL=jdbc:postgresql://127.0.0.1:1/unused \
      -DDATABASE_USERNAME=cds \
      -DDATABASE_PASSWORD=cds \
      -DCORS_ALLOWED_ORIGINS=https://www.omoikaneinnovations.com \
      -DADMIN_SECRET_KEY=cds-build-only \
      -Dspring.datasource.hikari.initialization-fail-timeout=-1 \
      -Dspring.flyway.enabled=false \
      -Dspring.jpa.hibernate.ddl-auto=none \
      -Dspring.jpa.properties.hibernate.boot.allow_jdbc_metadata_access=false \
      -Dspring.jpa.properties.hibernate.temp.use_jdbc_metadata_defaults=false \
      -Dapp.email.worker-enabled=false \
      -jar /app/app.jar \
    && java -Xshare:dump -XX:+UseSerialGC -Xms64m -XX:MaxRAM=512m \
      -XX:SharedClassListFile=/tmp/classes.lst \
      -XX:SharedArchiveFile=/app/application.jsa \
      -cp /app/app.jar \
    && rm -f /tmp/classes.lst \
    && chown 10001:10001 /app/application.jsa
USER 10001:10001
ENV SPRING_PROFILES_ACTIVE=prod
EXPOSE 8080
ENTRYPOINT ["java", "-Xms64m", "-XX:SharedArchiveFile=/app/application.jsa", "-jar", "/app/app.jar"]
