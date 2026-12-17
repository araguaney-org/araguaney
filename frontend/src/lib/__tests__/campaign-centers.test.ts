import { describe, expect, it } from "vitest"

import { groupCampaignCenters } from "../campaign-centers"

/* La sección "Dónde llevar tu donación" de /eventos/[slug] agrupa por país y
 * luego por estado, en el orden en que llegan del backend (país, estado,
 * nombre). Solo se enseñan nombre, estado y país. */

describe("groupCampaignCenters", () => {
  it("groups by country, then by state, keeping the server order", () => {
    const groups = groupCampaignCenters([
      { name: "Centro Alfa", state_name: "Jalisco", country_code: "MX" },
      { name: "Centro Zeta", state_name: "Jalisco", country_code: "MX" },
      { name: "Centro Norte", state_name: "Nuevo León", country_code: "MX" },
      { name: "Centro Beta", state_name: "Texas", country_code: "US" },
    ])

    expect(groups).toEqual([
      {
        countryCode: "MX",
        countryName: "México",
        flag: "🇲🇽",
        states: [
          { stateName: "Jalisco", centers: ["Centro Alfa", "Centro Zeta"] },
          { stateName: "Nuevo León", centers: ["Centro Norte"] },
        ],
      },
      {
        countryCode: "US",
        countryName: "Estados Unidos",
        flag: "🇺🇸",
        states: [{ stateName: "Texas", centers: ["Centro Beta"] }],
      },
    ])
  })

  it("keeps centers without a state or country in their own group", () => {
    const groups = groupCampaignCenters([
      { name: "Centro Nacional", state_name: null, country_code: "MX" },
      { name: "Centro Suelto", state_name: null, country_code: null },
    ])

    expect(groups).toEqual([
      {
        countryCode: "MX",
        countryName: "México",
        flag: "🇲🇽",
        states: [{ stateName: null, centers: ["Centro Nacional"] }],
      },
      { countryCode: null, countryName: "", flag: "", states: [{ stateName: null, centers: ["Centro Suelto"] }] },
    ])
  })

  it("returns nothing for an empty list", () => {
    expect(groupCampaignCenters([])).toEqual([])
  })
})
