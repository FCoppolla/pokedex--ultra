import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, of, tap, forkJoin } from 'rxjs';
import {
  Pokemon,
  PokemonListResponse,
  PokemonListItem,
  PokemonSpecies,
  EvolutionChainResponse
} from '../models/pokemon.model';

@Injectable({
  providedIn: 'root'
})
export class PokemonService {
  private apiUrl = 'https://pokeapi.co/api/v2';

  constructor(private http: HttpClient) { }

  // Buscar lista de Pokémon - CORRIGIDO
  getPokemons(limit: number = 100): Observable<PokemonListResponse> {
    return this.http.get<PokemonListResponse>(`${this.apiUrl}/pokemon?limit=${limit}`).pipe(
      catchError(error => {
        console.error('Erro ao buscar lista de Pokémon:', error);
        return of({ count: 0, next: null, previous: null, results: [] });
      })
    );
  }

  // Buscar detalhes de um Pokémon específico por nome
  getPokemonByName(name: string): Observable<Pokemon | null> {
    return this.http.get<Pokemon>(`${this.apiUrl}/pokemon/${name.toLowerCase()}`).pipe(
      tap(pokemon => {
        if (pokemon) {
          // Adiciona dados extras para facilitar o uso no template
          (pokemon as any).displayName = this.capitalizeFirstLetter(pokemon.name);
          (pokemon as any).displayHeight = `${pokemon.height / 10}m`;
          (pokemon as any).displayWeight = `${pokemon.weight / 10}kg`;
        }
      }),
      catchError(error => {
        console.error('Erro ao buscar Pokémon:', error);
        return of(null);
      })
    );
  }

  // Buscar detalhes por ID
  getPokemonById(id: number): Observable<Pokemon | null> {
    return this.http.get<Pokemon>(`${this.apiUrl}/pokemon/${id}`).pipe(
      catchError(error => {
        console.error('Erro ao buscar Pokémon:', error);
        return of(null);
      })
    );
  }

  // Buscar espécie do Pokémon
  getPokemonSpecies(name: string): Observable<PokemonSpecies | null> {
    return this.http.get<PokemonSpecies>(`${this.apiUrl}/pokemon-species/${name}`).pipe(
      catchError(error => {
        console.error('Erro ao buscar espécie do Pokémon:', error);
        return of(null);
      })
    );
  }

  // Buscar evolução chain
  getEvolutionChain(url: string): Observable<EvolutionChainResponse | null> {
    return this.http.get<EvolutionChainResponse>(url).pipe(
      catchError(error => {
        console.error('Erro ao buscar cadeia de evolução:', error);
        return of(null);
      })
    );
  }

  // Método para buscar múltiplos Pokémon
  getMultiplePokemon(names: string[]): Observable<(Pokemon | null)[]> {
    if (names.length === 0) {
      return of([]);
    }

    const requests = names.map(name =>
      this.getPokemonByName(name).pipe(
        catchError(error => {
          console.error(`Erro ao buscar ${name}:`, error);
          return of(null);
        })
      )
    );

    return forkJoin(requests);
  }

  // Método utilitário para capitalizar a primeira letra
  private capitalizeFirstLetter(text: string): string {
    return text.charAt(0).toUpperCase() + text.slice(1);
  }

  // Cache simples
  private cache = new Map<string, any>();

  getPokemonWithCache(name: string): Observable<Pokemon | null> {
    const cached = this.cache.get(name);
    if (cached) {
      return of(cached);
    }

    return this.getPokemonByName(name).pipe(
      tap(pokemon => {
        if (pokemon) {
          this.cache.set(name, pokemon);
        }
      })
    );
  }
}
