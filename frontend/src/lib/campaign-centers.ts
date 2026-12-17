import { flagEmoji } from "@/lib/countries"
import { countryName } from "@/lib/event-seo"
import type { PublicCampaignCenter } from "@/types"

/* Centros de una campaña agrupados por país y estado para su página pública.
 *
 * El backend ya los manda ordenados (país, estado, nombre); aquí solo se
 * agrupan sin reordenar, para que el orden viva en un solo lugar. */

export interface CampaignCenterState {
  stateName: string | null
  centers: string[]
}

export interface CampaignCenterCountry {
  countryCode: string | null
  countryName: string
  flag: string
  states: CampaignCenterState[]
}

export function groupCampaignCenters(
  centers: readonly PublicCampaignCenter[],
  locale: string = "es",
): CampaignCenterCountry[] {
  return centers.reduce<CampaignCenterCountry[]>((groups, center) => {
    const last = groups.at(-1)
    if (!last || last.countryCode !== center.country_code) {
      return [...groups, newCountry(center, locale)]
    }
    return [...groups.slice(0, -1), addToCountry(last, center)]
  }, [])
}

function newCountry(center: PublicCampaignCenter, locale: string): CampaignCenterCountry {
  return {
    countryCode: center.country_code,
    // Mismo nombre que el título de la página: `Intl`, para cualquier código ISO.
    countryName: countryName(center.country_code, locale) ?? center.country_code ?? "",
    flag: flagEmoji(center.country_code),
    states: [{ stateName: center.state_name, centers: [center.name] }],
  }
}

function addToCountry(
  country: CampaignCenterCountry,
  center: PublicCampaignCenter,
): CampaignCenterCountry {
  const lastState = country.states.at(-1)
  const states =
    lastState && lastState.stateName === center.state_name
      ? [...country.states.slice(0, -1), { ...lastState, centers: [...lastState.centers, center.name] }]
      : [...country.states, { stateName: center.state_name, centers: [center.name] }]
  return { ...country, states }
}
