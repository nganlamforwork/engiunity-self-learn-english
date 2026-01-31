#!/bin/bash
export JAVA_HOME=/Library/Java/JavaVirtualMachines/jdk-21.jdk/Contents/Home
export PATH=$JAVA_HOME/bin:$PATH

echo "Using Java Version:"
java -version
javac -version

echo "Removing target..."
rm -rf target

echo "Packaging..."
mvn package -DskipTests || { echo "Packaging failed"; exit 1; }

echo "Checking class version..."
javap -v target/classes/com/engiunity/filters/LoggingFilter.class | grep "major version"

echo "Running Application JAR..."
java -jar target/english-0.0.1-SNAPSHOT.jar
