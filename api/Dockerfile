# Stage 1: Base runtime environment
FROM mcr.microsoft.com/dotnet/aspnet:6.0 AS base
WORKDIR /app

# Document that this container listens on port 5555
EXPOSE 5555
# Instruct Kestrel (the ASP.NET web server) to listen on port 5555
ENV ASPNETCORE_URLS=http://+:5555

# Stage 2: Build environment
FROM mcr.microsoft.com/dotnet/sdk:6.0 AS build
WORKDIR /src

# Copy the project file and restore dependencies
COPY ["*.csproj", "./"]
RUN dotnet restore

# Copy the rest of the source code and build
COPY . .
RUN dotnet build -c Release -o /app/build

# Stage 3: Publish the application
FROM build AS publish
RUN dotnet publish -c Release -o /app/publish /p:UseAppHost=false

# Stage 4: Final runtime image
FROM base AS final
WORKDIR /app
COPY --from=publish /app/publish .

# IMPORTANT: Change "YourProjectName.dll" to the actual name of your compiled assembly
ENTRYPOINT ["dotnet", "ToDo.dll"]