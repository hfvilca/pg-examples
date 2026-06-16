FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

COPY src/DemoGraficos.Core/DemoGraficos.Core.csproj src/DemoGraficos.Core/
COPY src/DemoGraficos.Api/DemoGraficos.Api.csproj src/DemoGraficos.Api/
RUN dotnet restore src/DemoGraficos.Api/DemoGraficos.Api.csproj

COPY src/ src/
RUN dotnet publish src/DemoGraficos.Api/DemoGraficos.Api.csproj -c Release -o /app/publish /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS runtime
WORKDIR /app
ENV ASPNETCORE_URLS=http://+:8080
EXPOSE 8080
COPY --from=build /app/publish .
ENTRYPOINT ["dotnet", "DemoGraficos.Api.dll"]
