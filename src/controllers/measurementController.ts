import { Measurement as MeasurementDTO } from "@dto/Measurement";
import { Stats as StatsDTO } from "@dto/Stats";
import { Measurements as MeasurementsDTO } from "@dto/Measurements";
import { MeasurementService } from "@services/measurementService";

export async function createMeasurement(
  networkCode: string,
  gatewayMac: string,
  sensorMac: string,
  measurements: { value: number; createdAt: Date }[]
): Promise<void> {
  const measurementService = new MeasurementService();
  await measurementService.createMeasurement(
    networkCode,
    gatewayMac,
    sensorMac,
    measurements
  );
}

export async function getMeasurementsByNetwork(
  networkCode: string,
  sensorMacs?: string[],
  startDate?: Date,
  endDate?: Date,
  endpointType: 'measurements' | 'stats' | 'outliers' = 'measurements'
): Promise<MeasurementsDTO[]> {
  const measurementService = new MeasurementService();

  // If sensorMacs is not provided, get all sensors in the network
  if (!sensorMacs || sensorMacs.length === 0) {
    const sensors = await measurementService.getSensorsGatewaysByNetwork(networkCode);
    sensorMacs = sensors.map(s => s.sensorMac);
  }

  // Get all sensors in the network to validate sensorMacs
  const allSensors = await measurementService.getSensorsGatewaysByNetwork(networkCode);
  const validSensors = sensorMacs.filter(sensorMac => 
    allSensors.some(s => s.sensorMac === sensorMac)
  );

  // For each valid sensor, call the appropriate function based on endpointType
  return Promise.all(
    validSensors.map(async sensorMac => {
      const sensor = allSensors.find(s => s.sensorMac === sensorMac)!;
      const gatewayMac = sensor.gatewayMac;

      // Call the appropriate function based on endpointType
      switch (endpointType) {
        case 'measurements':
          return getMeasurementsBySensor(
            networkCode,
            gatewayMac,
            sensorMac,
            startDate,
            endDate
          );
        case 'stats':
          const stats = await getStats(
            networkCode,
            gatewayMac,
            sensorMac,
            startDate,
            endDate,
            true
          );
          return {
            sensorMacAddress: sensorMac,
            stats,
            measurements: undefined
          };
        case 'outliers':
          return getOutliers(
            networkCode,
            gatewayMac,
            sensorMac,
            startDate,
            endDate
          );
      }
    })
  );
}

export async function getMeasurementsBySensor(
  networkCode: string,
  gatewayMac: string,
  sensorMac: string,
  startDate?: Date,
  endDate?: Date
): Promise<MeasurementsDTO> {
  const measurementService = new MeasurementService();
  
  // Get measurements with outliers
  const measurements = await measurementService.detectOutliers(
    networkCode,
    gatewayMac,
    sensorMac,
    startDate,
    endDate
  );

  const result: MeasurementsDTO = {
    sensorMacAddress: sensorMac
  };

  // Only include stats if there are measurements to calculate them from
  //if (measurements.length > 0) {
    result.stats = await measurementService.calculateStats(
      networkCode,
      gatewayMac,
      sensorMac,
      startDate,
      endDate
    );
 // }

  // Only include measurements if there are any
  if (measurements.length > 0) {
    result.measurements = measurements;
  }

  return result;
}

export async function getStats(
  networkCode: string,
  gatewayMac: string,
  sensorMac: string,
  startDate?: Date,
  endDate?: Date,
  allowUndefined: boolean = false
): Promise<StatsDTO | undefined> {
  const measurementService = new MeasurementService();
  return measurementService.calculateStats(
    networkCode,
    gatewayMac,
    sensorMac,
    startDate,
    endDate,
    allowUndefined
  );
}

export async function getOutliers(
  networkCode: string,
  gatewayMac: string,
  sensorMac: string,
  startDate?: Date,
  endDate?: Date
): Promise<MeasurementsDTO> {
  const measurementService = new MeasurementService();
  const measurements = await measurementService.detectOutliers(
    networkCode,
    gatewayMac,
    sensorMac,
    startDate,
    endDate
  );

  // If no measurements found, return only sensorMacAddress
  if (measurements.length === 0) {
    return {
      sensorMacAddress: sensorMac,
      stats: await measurementService.calculateStats(networkCode,gatewayMac,sensorMac,startDate,endDate,true),
      measurements: undefined
    };
  }

  // Filter to only include measurements where isOutlier is true
  const outlierMeasurements = measurements.filter(measurement => measurement.isOutlier);

  // If no outliers found, return only sensorMacAddress and stats
  if (outlierMeasurements.length === 0) {
    return {
      sensorMacAddress: sensorMac,
      stats: await measurementService.calculateStats(
        networkCode,
        gatewayMac,
        sensorMac,
        startDate,
        endDate
      ),
      measurements: undefined
    };
  }

  return {
    sensorMacAddress: sensorMac,
    stats: await measurementService.calculateStats(
      networkCode,
      gatewayMac,
      sensorMac,
      startDate,
      endDate
    ),
    measurements: outlierMeasurements   
  };
} 