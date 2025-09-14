import { Component, Input, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { PokemonListItem, PokemonListResponse } from '../../models/pokemon.model';
import { PokemonService } from '../../services/pokemon';

@Component({
  selector: 'app-pokemon-list',
  standalone: true,
  imports: [
    CommonModule
  ],
  templateUrl: './pokemon-list.html',
  styleUrls: ['./pokemon-list.scss']
})
export class PokemonListComponent implements OnInit, OnChanges {
  @Input() searchTerm: string = '';

  loading: boolean = true;
  error: string = '';
  allPokemons: PokemonListItem[] = [];
  filteredPokemons: PokemonListItem[] = [];

  constructor(
    private router: Router,
    private pokemonService: PokemonService
  ) {}

  ngOnInit(): void {
    this.loadPokemons();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['searchTerm']) {
      this.filterPokemons();
    }
  }

  loadPokemons(): void {
    this.loading = true;
    this.error = '';

    this.pokemonService.getPokemons(100).pipe(
      finalize(() => this.loading = false)
    ).subscribe({
      next: (response: PokemonListResponse) => {
        this.allPokemons = response.results;
        this.filteredPokemons = [...response.results];
      },
      error: (err) => {
        this.error = 'Erro ao carregar os Pokémon';
        console.error(err);
      }
    });
  }

  private filterPokemons(): void {
    if (!this.searchTerm.trim()) {
      this.filteredPokemons = [...this.allPokemons];
      return;
    }

    this.filteredPokemons = this.allPokemons.filter(pokemon =>
      pokemon.name.toLowerCase().includes(this.searchTerm.toLowerCase().trim())
    );
  }

  navigateToPokemon(name: string): void {
    this.router.navigate(['/pokemon', name]);
  }

  getPokemonId(pokemon: PokemonListItem): string {
    const matches = pokemon.url.match(/\/(\d+)\/$/);
    return matches ? matches[1] : '???';
  }

  getPokemonImage(pokemon: PokemonListItem): string {
    const id = this.getPokemonId(pokemon);
    return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
  }
}
