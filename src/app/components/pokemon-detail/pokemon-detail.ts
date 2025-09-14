import { PokemonService } from './../../services/pokemon';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-pokemon-detail',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './pokemon-detail.html',
  styleUrls: ['./pokemon-detail.scss']
})
export class PokemonDetailComponent implements OnInit, OnDestroy {
  pokemon: any = null;
  loading: boolean = true;
  error: string = '';
  private routeSub!: Subscription;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private pokemonService: PokemonService
  ) {}

  ngOnInit(): void {
    this.routeSub = this.route.params.subscribe(params => {
      const pokemonName = params['name'];
      this.loadPokemonDetails(pokemonName);
    });
  }

  ngOnDestroy(): void {
    if (this.routeSub) {
      this.routeSub.unsubscribe();
    }
  }

  loadPokemonDetails(name: string): void {
    this.loading = true;
    this.error = '';

    this.pokemonService.getPokemonByName(name).subscribe({
      next: (data) => {
        if (data) {
          this.pokemon = data;
        } else {
          this.error = 'Pokémon não encontrado';
        }
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Erro ao carregar detalhes do Pokémon';
        this.loading = false;
        console.error(err);
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/']);
  }

  getTypeColor(type: string): string {
    const typeColors: { [key: string]: string } = {
      normal: '#A8A878',
      fire: '#F08030',
      water: '#6890F0',
      electric: '#F8D030',
      grass: '#78C850',
      ice: '#98D8D8',
      fighting: '#C03028',
      poison: '#A040A0',
      ground: '#E0C068',
      flying: '#A890F0',
      psychic: '#F85888',
      bug: '#A8B820',
      rock: '#B8A038',
      ghost: '#705898',
      dragon: '#7038F8',
      dark: '#705848',
      steel: '#B8B8D0',
      fairy: '#EE99AC'
    };

    return typeColors[type.toLowerCase()] || '#777';
  }

  getStatColor(statValue: number): string {
    if (statValue >= 100) return '#4caf50';
    if (statValue >= 70) return '#ff9800';
    return '#f44336';
  }

  getPokemonImage(): string {
    return this.pokemon?.sprites?.other?.['official-artwork']?.front_default ||
           this.pokemon?.sprites?.front_default ||
           'assets/pokemon-placeholder.png';
  }

  getAbilityDescription(ability: any): string {
    return ability.is_hidden ? 'Habilidade Oculta' : 'Habilidade Normal';
  }
}
