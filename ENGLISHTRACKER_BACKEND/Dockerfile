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
COPY --from=builder /build/target/englishtracker-backend-*.jar app.jar
EXPOSE 8080
# TieredStopAtLevel=1: C1-only JIT starts Spring noticeably faster on the small CPUs of free hosting.
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75.0", "-XX:+UseSerialGC", "-XX:TieredStopAtLevel=1", "-Duser.timezone=Asia/Ho_Chi_Minh", "-jar", "/app/app.jar"]
