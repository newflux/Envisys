// Page titles, meta descriptions and heading lines from the SEO team's keyword plan (New Website Analysis sheet, Dec 2026),
// cleaned. title/desc go in the <head>; h1 is the keyword line under a page's big name (same <h1>); h2 is the keyword line under
// the page's first section heading. seo.ts and the pages read this one file.
export const seoCopy: Record<string, { title: string; desc: string; h1?: string; h2?: string }> = {
  "/": {
    "title": "Environmental Test Chamber Manufacturers in India | Envisys",
    "desc": "Environmental test chamber manufacturers in India offering climatic, thermal shock, altitude, vibration and specialised testing solutions for diverse industries.",
    "h1": "Environmental test chamber manufacturers in India"
  },
  "/products/environmental-test-chambers": {
    "title": "Environmental Test Chambers (ET Series) | Envisys",
    "desc": "Explore Envisys environmental test chambers for precise temperature and humidity testing, with multiple models, sizes and customisation options.",
    "h1": "Environmental Test Chambers for Precise Temperature and Humidity Testing",
    "h2": "Environmental test chambers for climate simulation and product validation"
  },
  "/products/benchtop-environmental-chamber": {
    "title": "Benchtop Environmental Chamber (EM) | Envisys Technologies",
    "desc": "Explore Envisys Benchtop Environmental Chamber (EM) for compact temperature and humidity testing, with 30–100 L capacities and models up to 150°C.",
    "h1": "Benchtop Environmental Chamber: EM Series Mini Chambers, 30 to 100 L",
    "h2": "Benchtop environmental chambers for component-level testing"
  },
  "/products/walk-in-environmental-chamber": {
    "title": "Walk-in Environmental Chamber (EWS) | Envisys Technologies",
    "desc": "Explore walk-in environmental chambers by Envisys, designed to test large products, vehicles and equipment in controlled environments.",
    "h1": "Walk-in Environmental Chamber: EWS and EWM Rooms from 8 to 36 m³",
    "h2": "Walk-in chambers for vehicles, battery packs and large assemblies"
  },
  "/products/sub-zero-chamber": {
    "title": "Sub Zero Chamber (ESC) Supplier | Envisys Technologies",
    "desc": "Need accurate low-temperature testing? Envisys Technologies offers a precision sub zero chamber in India for testing razor blades, automotive parts, and more.",
    "h1": "Sub-Zero Chamber for Razor Blade and Automotive Component Treatment",
    "h2": "Cascade cooling to −80 °C, with an LN2 option to −175 °C"
  },
  "/products/water-cooled-industrial-chiller": {
    "title": "Water Cooled Industrial Chiller (ETC) | Envisys Technologies",
    "desc": "Explore Envisys water cooled industrial chiller solutions for process cooling, with 2 to 60 TR capacities and reliable performance for industrial applications.",
    "h1": "Water Cooled Industrial Chiller for Efficient Process Cooling Applications",
    "h2": "Water cooled chillers with a built-in DM water tank and pump"
  },
  "/products/industrial-oven-dryer": {
    "title": "Industrial Oven Dryer (EO) | Envisys Technologies",
    "desc": "Explore Envisys industrial oven dryer solutions for uniform heating, curing, ageing and drying across various industrial applications.",
    "h1": "Industrial Oven Dryer: EO Ovens up to 250 °C and ETD Tray Dryers",
    "h2": "Industrial ovens for curing, ageing, annealing and drying"
  },
  "/products/temperature-forcing-system": {
    "title": "Temperature Forcing System (ETFS) | Envisys Technologies",
    "desc": "Envisys Technologies offers Temperature Forcing System solutions for precise thermal testing and reliable control across industries in India.",
    "h1": "Temperature Forcing System for Precise Semiconductor and Chip Testing",
    "h2": "Direct-to-chip cooling from −40 °C and heating to +125 °C"
  },
  "/products/thermal-shock-chambers": {
    "title": "Thermal Shock Chambers (ETS) | Envisys Technologies",
    "desc": "Explore Envisys thermal shock chambers for testing products under sudden hot and cold conditions to identify weaknesses and improve product reliability.",
    "h1": "Thermal Shock Chambers for Rapid Temperature Transition Testing",
    "h2": "Thermal shock testing for materials and components"
  },
  "/products/altitude-test-chambers": {
    "title": "Altitude Test Chambers (EA) | Envisys Technologies",
    "desc": "Explore Envisys altitude test chambers designed to test products under low air pressure and temperature conditions similar to high-altitude environments.",
    "h1": "Altitude Test Chambers for Simulating High-Altitude Environmental Conditions",
    "h2": "For avionics, drones, air-shipped batteries and defence equipment"
  },
  "/products/vacuum-degassing-chamber": {
    "title": "Vacuum Degassing Chamber (EVD) | Envisys Technologies",
    "desc": "Explore Envisys vacuum degassing chambers designed to remove trapped gases from materials using controlled heat and low-pressure conditions.",
    "h1": "Vacuum Degassing Chamber for Controlled Heating and Material Outgassing",
    "h2": "Vacuum degassing with controlled heat and low pressure"
  },
  "/products/vibration-test-chamber": {
    "title": "Vibration Test Chamber (ETV) | Envisys Technologies",
    "desc": "Explore Envisys vibration test chamber solutions designed to combine environmental conditions with vibration testing for reliable product validation.",
    "h1": "Vibration Test Chamber for Combined Environmental and Mechanical Testing",
    "h2": "Combined climatic and vibration testing for product durability"
  },
  "/products/vibration-shakers": {
    "title": "Vibration Shakers (EVS) | Envisys Technologies",
    "desc": "Explore Envisys vibration shakers for testing product strength and durability under vibration and shock conditions across various industries.",
    "h1": "Vibration Shakers: EVS Electrodynamic Systems from 6 kN to 200 kN",
    "h2": "Electrodynamic shakers for durability and structural testing"
  },
  "/products/utm-interface-environmental-test-chamber": {
    "title": "UTM Interface Environmental Test Chamber | Envisys",
    "desc": "Explore UTM interface environmental test chambers for tensile, compression and flexural testing under controlled temperature, humidity and salt fog conditions.",
    "h1": "UTM Interface Environmental Test Chamber for Controlled Material Testing",
    "h2": "For pulling, pressing and bending specimens in a controlled climate"
  },
  "/products/drop-test-machine": {
    "title": "Drop Test Machine (DTM) | Envisys Technologies",
    "desc": "Explore Envisys drop test machine for face, edge and corner drop testing of packages and products, with drop heights up to 2000 mm and loads up to 80 kg.",
    "h1": "Drop Test Machine: Semi-Automatic, Drops up to 2 m, Loads up to 80 kg",
    "h2": "For packaged products, shipping cartons and handheld electronics"
  },
  "/products/thermomechanical-test-chamber": {
    "title": "Thermomechanical Test Chamber (ETM) | Envisys Technologies",
    "desc": "Explore Envisys thermomechanical test chamber for tensile and cantilever testing of electrical insulators under controlled temperature and mechanical loads.",
    "h1": "Thermomechanical Test Chamber: Tensile and Cantilever Testing of Insulators",
    "h2": "With built-in refrigeration, control panel and hydraulic load frame"
  },
  "/products/rain-test-chamber": {
    "title": "Industrial Rain Test Chamber (ER) | Envisys Technologies",
    "desc": "Explore Envisys rain test chamber for checking product water resistance against rain, water sprays and powerful jets across different industries.",
    "h1": "Rain Test Chamber (ER Series) for IPX1 to IPX9K Water Ingress Testing",
    "h2": "From 1000 to 3700 L chambers to room-level rigs and immersion tanks"
  },
  "/products/dust-test-chambers": {
    "title": "Dust Test Chambers (EDC) | Envisys Technologies",
    "desc": "Explore Envisys dust test chambers for IP5X and IP6X testing, designed to evaluate product resistance to dust and sand ingress across industrial applications.",
    "h1": "Dust Chambers (EDC Series) for IP5X and IP6X Dust Ingress Testing",
    "h2": "For automotive lamps, outdoor electronics and defence equipment"
  },
  "/products/salt-spray-test-chamber": {
    "title": "Salt Spray Test Chamber (ECS) | Envisys Technologies",
    "desc": "Explore Envisys salt spray test chamber for corrosion testing of metals, coatings and automotive components, meeting ASTM B117 and ISO 9227 standards.",
    "h1": "Salt Spray Test Chamber: EBS Salt Fog and ECS Cyclic Corrosion Models",
    "h2": "For coatings, plating, automotive parts and marine hardware"
  },
  "/products/fogging-test-chambers": {
    "title": "Fogging Test Chambers (EFG) | Envisys Technologies",
    "desc": "Explore Envisys fogging test chambers for evaluating volatile emissions and condensation from automotive interior materials under controlled conditions.",
    "h1": "Fogging Test Chambers for Automotive Headlamp and Lamp Assembly Testing",
    "h2": "Heat, humidity, infrared and rain on both sides of the lamp"
  },
  "/products/solar-simulation-chambers": {
    "title": "Solar Simulation Chambers (ESR) | Envisys Technologies",
    "desc": "Explore Envisys solar simulation chambers for simulating sunlight, temperature and humidity to evaluate product durability and material performance.",
    "h1": "Solar Simulation Chambers for Accelerated Sunlight Exposure Testing",
    "h2": "Simulated sunlight for material durability and product performance"
  },
  "/products/uv-weathering-test-chamber": {
    "title": "UV Weathering Test Chamber (EUV) | Envisys Technologies",
    "desc": "Explore Envisys UV weathering test chamber for simulating sunlight, moisture and temperature to evaluate material durability and resistance to weathering.",
    "h1": "UV Weathering Test Chamber for Accelerated Material Degradation Testing",
    "h2": "UV, moisture and heat for accelerated weathering"
  },
  "/products/xenon-arc-test-chamber": {
    "title": "Xenon Arc Test Chamber (SX) | Envisys Technologies",
    "desc": "Explore Envisys xenon arc test chamber to test product durability against sunlight, heat, humidity and water exposure across various industries.",
    "h1": "Xenon Arc Test Chamber: 6.5 kW Full-Spectrum Sunlight Simulation (SX-6500-H)",
    "h2": "Material ageing and colour stability under full-spectrum light"
  },
  "/products/battery-test-chambers": {
    "title": "Battery Test Chambers (ETB) | Envisys Technologies",
    "desc": "Explore Envisys battery test chambers for evaluating battery safety, performance and reliability under controlled temperature and environmental conditions.",
    "h1": "Battery Test Chambers (ETB Series): Fire Suppression and Gas Detection, 150 to 1400 L",
    "h2": "For EV cells, modules, packs and energy-storage batteries"
  },
  "/products/solar-panel-testing-chambers": {
    "title": "Solar Panel Testing Chambers for PV Module Testing | Envisys",
    "desc": "Explore Envisys solar panel testing chambers for temperature cycling, humidity freeze and damp heat testing of solar panels and PV modules.",
    "h1": "Solar Panel Testing Chambers for PV Module Reliability and Performance Testing",
    "h2": "Thermal cycling, humidity freeze and damp heat for PV modules"
  },
  "/products/e-motor-test-chamber": {
    "title": "E-Motor Test Chamber for Electric Motor Testing | Envisys",
    "desc": "Explore Envisys E-Motor test chamber for evaluating electric motor performance and durability under controlled temperature and environmental conditions.",
    "h1": "E-Motor Test Chamber for 10 kW to 200 kW Electric Motors (ETE Series)",
    "h2": "Remote water-cooled refrigeration and conditioned air through insulated ducts"
  },
  "/verticals": {
    "title": "Six ways to work with Envisys | Envisys Technologies",
    "desc": "Design & Build, Express Factory, Testing Services, Rentals, After Sales & AMCs, Refurbishment & Buy-back: every way Envisys stands behind a test chamber."
  },
  "/verticals/custom-environmental-test-chamber": {
    "title": "Custom Environmental Test Chamber Design & Build | Envisys",
    "desc": "Explore standard and custom environmental test chamber design and build solutions engineered around your test application, performance, safety and site needs.",
    "h1": "Custom Environmental Test Chamber Design and Manufacturing for Specialized Testing Requirements",
    "h2": "Built from the closest proven platform, customised where your test needs it"
  },
  "/verticals/express": {
    "title": "Express Environmental Test Chambers | Envisys Technologies",
    "desc": "Explore Envisys Express test chambers for quick procurement of standard environmental testing solutions with ready configurations and shorter delivery timelines."
  },
  "/verticals/environmental-testing-services": {
    "title": "Environmental Testing Services | NABL Accredited Lab, India",
    "desc": "Environmental testing services at Envisys for product qualification, reliability and performance testing, backed by advanced facilities and NABL accreditation.",
    "h1": "Environmental Testing Services for Product Reliability and Compliance Validation",
    "h2": "At Vistara, our lab accredited to ISO/IEC 17025:2017"
  },
  "/verticals/environmental-test-chamber-rental": {
    "title": "Environmental Test Chamber Rental in India | Envisys",
    "desc": "Choose environmental test chamber rental from Envisys for short-term, periodic and project-based testing with flexible rental plans and reliable support.",
    "h1": "Environmental Test Chamber Rental Across India for Short-Term and Project Testing",
    "h2": "No upfront cost of owning one, on monthly to annual terms"
  },
  "/verticals/aftersales": {
    "title": "Environmental Chamber AMC & Maintenance Services | Envisys",
    "desc": "Environmental chamber AMC in India: preventive and comprehensive plans for maintenance, breakdown repair and spares. Get a response within 24 hours.",
    "h1": "Environmental Chamber AMC and After-Sales Service Across India",
    "h2": "Environmental chamber AMC and maintenance built around test continuity"
  },
  "/verticals/refurb": {
    "title": "Environmental Chamber Refurbishment & Buy-back | Envisys",
    "desc": "Environmental chamber refurbishment, upgrades and buy-back for any make. Modernise controls, extend working life or recover value from idle chambers.",
    "h1": "Environmental Chamber Refurbishment and Buy-Back for Chambers of Any Make",
    "h2": "Upgrades where feasible, restored where it pays back"
  },
  "/industries": {
    "title": "Test Chambers for Automotive, Electronics, Aerospace & Defence",
    "desc": "Explore Envisys testing solutions for the electronics, automotive, aerospace and defense industries, supporting product testing and reliability validation."
  },
  "/environmental-test-chambers-in-stock": {
    "title": "Environmental Test Chambers in Stock | Ready to Ship",
    "desc": "Explore environmental test chambers in stock at Envisys Bengaluru, with available models, sizes and dispatch timelines for delivery across India in 10–15 days."
  },
  "/about": {
    "title": "About Envisys | Environmental Test Chamber Manufacturer",
    "desc": "Learn about Envisys Technologies, an environmental test chamber manufacturer in India with in-house manufacturing, NABL-accredited testing & 40+ years of expertise."
  },
  "/resources": {
    "title": "Environmental Testing Resources, Blogs & Insights | Envisys",
    "desc": "Explore Envisys resources featuring expert insights, blogs, technical guides and updates on environmental testing, test chambers and industry applications."
  },
  "/contact-us": {
    "title": "Contact Envisys Technologies | Test Chamber Enquiries",
    "desc": "Contact Envisys Technologies for environmental test chamber enquiries, product information, custom testing solutions, rental options, technical support and more."
  }
}
