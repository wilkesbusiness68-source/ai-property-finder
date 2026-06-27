const raw = [
  { id: 10010001, address: '14 Coral Avenue', suburb: 'Clifton Beach', state: 'QLD', postcode: '4879', price: 875000, beds: 4, baths: 2, cars: 2, land: 520, type: 'House', features: ['Pool', 'Air Conditioning', 'Outdoor Entertaining', 'Solar Panels'], headline: 'Stunning family home with pool and ocean views', days: 8 },
  { id: 10010002, address: '3/22 Esplanade',   suburb: 'Cairns City',   state: 'QLD', postcode: '4870', price: 495000, beds: 2, baths: 1, cars: 1, land: 0,   type: 'Apartment', features: ['Air Conditioning', 'Balcony', 'Gym', 'Security'], headline: 'Executive city apartment with panoramic views', days: 14 },
  { id: 10010003, address: '88 Sunrise Drive',  suburb: 'Palm Cove',     state: 'QLD', postcode: '4879', price: 1100000, beds: 5, baths: 3, cars: 2, land: 720, type: 'House', features: ['Pool', 'Air Conditioning', 'Outdoor Entertaining', 'Shed'], headline: 'Architect-designed luxury home steps from the beach', days: 3 },
  { id: 10010004, address: '11 Mango Street',   suburb: 'Gordonvale',    state: 'QLD', postcode: '4865', price: 450000, beds: 3, baths: 2, cars: 2, land: 680, type: 'House', features: ['Air Conditioning', 'Shed', 'Garden'], headline: 'Solid family home on large block with rural feel', days: 21 },
  { id: 10010005, address: '7/45 Abbott Street',suburb: 'Cairns City',   state: 'QLD', postcode: '4870', price: 420000, beds: 2, baths: 1, cars: 1, land: 0,   type: 'Apartment', features: ['Air Conditioning', 'Pool', 'Gym'], headline: 'Modern apartment in the heart of the CBD', days: 6 },
  { id: 10010006, address: '32 Hibiscus Close', suburb: 'Smithfield',    state: 'QLD', postcode: '4878', price: 690000, beds: 4, baths: 2, cars: 2, land: 480, type: 'House', features: ['Air Conditioning', 'Outdoor Entertaining', 'Solar Panels'], headline: 'Well-presented family home near the Esplanade', days: 11 },
  { id: 10010007, address: '19 Bowen Road',     suburb: 'Hermit Park',   state: 'QLD', postcode: '4812', price: 520000, beds: 3, baths: 1, cars: 1, land: 410, type: 'House', features: ['Air Conditioning', 'Garden'], headline: 'Classic Queenslander with modern renovations throughout', days: 28 },
  { id: 10010008, address: '5 Pacific Parade',  suburb: 'Earlville',     state: 'QLD', postcode: '4870', price: 580000, beds: 3, baths: 2, cars: 2, land: 350, type: 'Townhouse', features: ['Air Conditioning', 'Courtyard', 'Security'], headline: 'Low-maintenance townhouse in a quiet complex', days: 5 },
  { id: 10010009, address: '101 Edge Hill Road',suburb: 'Edge Hill',     state: 'QLD', postcode: '4870', price: 780000, beds: 4, baths: 2, cars: 2, land: 600, type: 'House', features: ['Pool', 'Air Conditioning', 'Shed', 'Solar Panels'], headline: 'Elevated home with sweeping views to the Coral Sea', days: 16 },
  { id: 10010010, address: '2/8 Lake Street',   suburb: 'Cairns City',   state: 'QLD', postcode: '4870', price: 465000, beds: 2, baths: 2, cars: 1, land: 0,   type: 'Apartment', features: ['Air Conditioning', 'Balcony', 'Pool'], headline: 'Sleek city apartment with resort-style facilities', days: 9 },
  { id: 10010011, address: '44 Barrine Drive',  suburb: 'Redlynch',      state: 'QLD', postcode: '4870', price: 650000, beds: 4, baths: 2, cars: 2, land: 550, type: 'House', features: ['Air Conditioning', 'Outdoor Entertaining', 'Pool', 'Solar Panels'], headline: 'Family entertainer in leafy Redlynch Valley', days: 4 },
  { id: 10010012, address: '17 Greenway Avenue',suburb: 'Brinsmead',     state: 'QLD', postcode: '4870', price: 725000, beds: 4, baths: 2, cars: 2, land: 630, type: 'House', features: ['Air Conditioning', 'Outdoor Entertaining', 'Shed'], headline: 'Spacious family home in a prestigious pocket', days: 19 },
]

export const mockProperties = raw.map((p) => ({
  type: 'PropertyListing',
  listing: {
    id: p.id,
    listingType: 'Sale',
    priceDetails: { displayPrice: `$${p.price.toLocaleString('en-AU')}`, price: p.price },
    media: [{ category: 'Image', url: `https://picsum.photos/seed/prop${p.id}/800/500` }],
    propertyDetails: {
      propertyType: p.type,
      bedrooms: p.beds,
      bathrooms: p.baths,
      carspaces: p.cars,
      landArea: p.land,
      street: p.address,
      suburb: p.suburb,
      state: p.state,
      postCode: p.postcode,
      displayableAddress: `${p.address}, ${p.suburb} ${p.state} ${p.postcode}`,
      features: p.features,
    },
    listingSlug: `${p.address.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')}-${p.suburb.toLowerCase().replace(/\s+/g, '-')}-${p.state.toLowerCase()}-${p.postcode}-${p.id}`,
    headline: p.headline,
    daysListed: p.days,
    listingUrl: `https://www.domain.com.au/${p.address.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')}-${p.suburb.toLowerCase().replace(/\s+/g, '-')}-${p.state.toLowerCase()}-${p.postcode}-${p.id}`,
  },
}))

export const transformListing = (raw) => {
  const l = raw.listing
  const d = l.propertyDetails
  return {
    domain_listing_id: String(l.id),
    address: d.displayableAddress,
    suburb: d.suburb,
    state: d.state,
    postcode: d.postCode,
    price: l.priceDetails.price,
    bedrooms: d.bedrooms,
    bathrooms: d.bathrooms,
    car_spaces: d.carspaces,
    land_size: d.landArea ?? 0,
    property_type: d.propertyType,
    features: d.features ?? [],
    description: l.headline,
    images: l.media?.filter((m) => m.category === 'Image').map((m) => m.url) ?? [],
    listing_url: l.listingUrl ?? '',
    days_on_market: l.daysListed ?? 0,
  }
}

export const transformedProperties = mockProperties.map(transformListing)
