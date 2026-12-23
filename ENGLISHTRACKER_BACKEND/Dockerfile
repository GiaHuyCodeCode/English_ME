FROM maven:3.9.9-eclipse-temurin-21-alpine AS builder
WORKDIR /build
COPY pom.xml .
RUN mvn dependency:go-offline -B
COPY src ./src
RUN mvn clean package -DskipTests -B

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
ENV TZ=Asia/Ho_Chi_Minh
RUN apk add --no-cache tzdata wget && mkdir -p /app/storage/pdfs /app/storage/images
COPY --from=builder /build/target/englishtracker-backend-*.jar /tmp/app.jar
# Unpacked layout (thin jar + lib/): the class archive below only works with plain jars, not jars nested in a fat jar.
RUN java -Djarmode=tools -jar /tmp/app.jar extract --destination /app/run --application-filename app.jar && rm /tmp/app.jar
WORKDIR /app/run
# TieredStopAtLevel=1: C1-only JIT starts Spring noticeably faster on the small CPUs of free hosting.
# Shared by the training run and the real start: the class archive is rejected if the JVM options do not match.
ENV APP_JVM_OPTS="-XX:MaxRAMPercentage=75.0 -XX:+UseSerialGC -XX:TieredStopAtLevel=1 -Duser.timezone=Asia/Ho_Chi_Minh"
# AppCDS training run: starts Spring without a database, saves the loaded classes to app.jsa and exits.
# Cuts the CPU time of a start by about 40%. Must run in this final image, on the same JVM and jar files.
# The seed password here is a placeholder for this run only: it exits before any account is created.
RUN java $APP_JVM_OPTS -XX:ArchiveClassesAtExit=app.jsa -Dspring.context.exit=onRefresh \
      -Dspring.flyway.enabled=false -Dspring.jpa.hibernate.ddl-auto=none \
      -Dspring.jpa.database-platform=org.hibernate.dialect.PostgreSQLDialect \
      -Dspring.jpa.properties.hibernate.boot.allow_jdbc_metadata_access=false \
      -Dapp.seed.admin-password=unused-at-build \
      -jar app.jar && test -s app.jsa
EXPOSE 8080
# exec keeps java as PID 1, so it receives the host's stop signal and shuts down cleanly.
ENTRYPOINT ["sh", "-c", "exec java $APP_JVM_OPTS -XX:SharedArchiveFile=app.jsa -jar app.jar"]
