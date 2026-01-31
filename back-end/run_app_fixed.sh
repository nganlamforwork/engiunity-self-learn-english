#!/bin/bash
export JAVA_HOME=/Library/Java/JavaVirtualMachines/jdk-21.jdk/Contents/Home
export PATH=$JAVA_HOME/bin:$PATH

echo "Using Java Version:"
java -version
javac -version

echo "Checking Maven Version..."
mvn -version

echo "Removing target..."
rm -rf target

echo "Packaging..."
mvn package -DskipTests -Dmaven.compiler.fork=true -Dmaven.compiler.executable=$JAVA_HOME/bin/javac || { echo "Packaging failed"; exit 1; }

echo "Checking class version (LoggingFilter)..."
javap -v target/classes/com/engiunity/filters/LoggingFilter.class | grep "major version"

echo "Checking class version (UserMapperImpl)..."
javap -v target/classes/com/engiunity/modules/user/mapper/UserMapperImpl.class | grep "major version"

echo "Running Application JAR..."
java -jar target/english-0.0.1-SNAPSHOT.jar
