#!/usr/bin/env node
import * as fs from "fs";
import * as path from "path";

// An array of properties to keep in the new GeoJSON file.
// Modify this array to include the properties you want to extract.
const propertiesToKeep = ["LINK_ID", "F_NODE", "T_NODE", "LANES"];

// --- Main execution ---

// Get input and output file paths from command-line arguments.
const inputFile = process.argv[2];
const outputFile = process.argv[3];

// Validate command-line arguments.
if (!inputFile || !outputFile) {
  console.error(
    "Usage: ts-node filter_props_cli.ts <input_geojson> <output_geojson>"
  );
  process.exit(1);
}

try {
  // Resolve absolute paths.
  const inputFilePath = path.resolve(inputFile);
  const outputFilePath = path.resolve(outputFile);

  // Read and parse the input GeoJSON file.
  const geojsonBuffer = fs.readFileSync(inputFilePath);
  const geojson = JSON.parse(geojsonBuffer.toString());

  // Ensure the input is a valid GeoJSON FeatureCollection.
  if (
    geojson.type !== "FeatureCollection" ||
    !Array.isArray(geojson.features)
  ) {
    throw new Error("Invalid GeoJSON format. Expected a FeatureCollection.");
  }

  // Filter the properties for each feature.
  const newFeatures = geojson.features.map((feature: any) => {
    const newProperties: { [key: string]: any } = {};
    if (feature.properties) {
      for (const prop of propertiesToKeep) {
        if (feature.properties[prop] !== undefined) {
          newProperties[prop] = feature.properties[prop];
        }
      }
    }
    return {
      ...feature,
      properties: newProperties,
    };
  });

  // Create the new GeoJSON object.
  const newGeoJSON = {
    ...geojson,
    features: newFeatures,
  };

  // Write the new GeoJSON object to the output file.
  fs.writeFileSync(outputFilePath, JSON.stringify(newGeoJSON, null, 2));

  console.log(
    `Successfully filtered properties and saved to ${outputFilePath}`
  );
} catch (error) {
  console.error("An error occurred:", error);
  process.exit(1);
}
