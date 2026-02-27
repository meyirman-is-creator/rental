export const VEHICLES_LIST_SUBSCRIPTION = `
  subscription OnVehiclesListUpdate {
    onVehiclesListUpdate {
      updatedCount
      timestamp
      vehicles {
        id
        imei
        plateNumber
        brand
        model
        year
        color
        autoClass
        fuelType
        bodyType
        transmission
        driveType
        engineVolume
        seats
        status
        lat
        lon
        speed
        fuelLevel
        mileage
        engineOn
        pricePerMinute
        pricePerHour
        pricePerDay
        openFee
        photos
        rating
      }
    }
  }
`;
