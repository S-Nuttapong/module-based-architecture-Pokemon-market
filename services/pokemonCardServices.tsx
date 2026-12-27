import axios from "axios";
import { PokemonTCG } from "pokemon-tcg-sdk-typescript";
import { IPokemonCard } from "../@types/pokemonCard";

export type PokemonCardParameters = PokemonTCG.Parameter;

const MAX_ATTEMPTS = 6;

/** the public API intermittently responds with 5xx, so retry those with a short backoff */
const withRetry = async <T,>(request: () => Promise<T>): Promise<T> => {
  for (let attempt = 1; ; attempt++) {
    try {
      return await request();
    } catch (error) {
      if (attempt >= MAX_ATTEMPTS) throw error;
      await new Promise((resolve) => setTimeout(resolve, attempt * 200));
    }
  }
};

/**
 * wrapper for pokemon card services built on top 3rd party with more up to date type
 * @todo create interface for services, then gradually implement our services base on the official doc, and essentially opt out of the 3rd party lib, as the type is a bit out date
 * @see https://docs.pokemontcg.io/api-reference/cards/search-cards
 */
export const pokemonCardServices = {
  ...PokemonTCG,
  findCardsByQueries: async (
    params: PokemonCardParameters
  ): Promise<IPokemonCard[]> =>
    (await withRetry(() =>
      PokemonTCG.findCardsByQueries(params)
    )) as IPokemonCard[],
  getAllSets: () => withRetry(() => PokemonTCG.getAllSets()),
  getAll: async (params?: PokemonCardParameters) => {
    const { data: results } = await withRetry(() =>
      axios({
        url: "https://api.pokemontcg.io/v2/cards",
        method: "get",
        params,
      })
    );
    return results.data as IPokemonCard[];
  },
};
