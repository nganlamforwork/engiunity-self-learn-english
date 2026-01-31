#!/bin/bash
export JAVA_HOME=/Library/Java/JavaVirtualMachines/jdk-21.jdk/Contents/Home
export PATH=$JAVA_HOME/bin:$PATH

echo "Using Java Version:"
java -version // turbo

echo "Cleaning and Compiling..."
mvn clean compile

echo "Running Application..."
mvn spring-boot:run
