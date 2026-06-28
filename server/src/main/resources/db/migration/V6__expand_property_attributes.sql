ALTER TABLE properties ADD COLUMN bedrooms INTEGER;
ALTER TABLE properties ADD COLUMN bathrooms INTEGER;
ALTER TABLE properties ADD COLUMN area NUMERIC(15,2);
ALTER TABLE properties ADD COLUMN furnishing_status VARCHAR(50);
ALTER TABLE properties ADD COLUMN maintenance_fees NUMERIC(15,2);
ALTER TABLE properties ADD COLUMN taxes NUMERIC(15,2);
ALTER TABLE properties ADD COLUMN ownership_type VARCHAR(100);
ALTER TABLE properties ADD COLUMN virtual_tour_url VARCHAR(500);

CREATE TABLE property_amenities (
    property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
    amenity VARCHAR(100) NOT NULL,
    PRIMARY KEY (property_id, amenity)
);
