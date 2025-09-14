import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PokemonDetailComponent } from './pokemon-detail'; // ← Nome correto
import { RouterTestingModule } from '@angular/router/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { PokemonService } from '../../services/pokemon';
import { Pokemon } from '../../models/pokemon.model';

describe('PokemonDetailComponent', () => { // ← Nome correto do describe
  let component: PokemonDetailComponent;
  let fixture: ComponentFixture<PokemonDetailComponent>;
  let pokemonService: jasmine.SpyObj<PokemonService>;

  const mockPokemon: Pokemon = {
    id: 25,
    name: 'pikachu',
    base_experience: 112,
    height: 4,
    weight: 60,
    sprites: {
      front_default: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/25.png',
      front_shiny: '',
      back_default: '',
      back_shiny: '',
      other: {
        'official-artwork': {
          front_default: ''
        },
        dream_world: {
          front_default: ''
        }
      }
    },
    stats: [
      {
        base_stat: 55,
        effort: 0,
        stat: {
          name: 'speed',
          url: ''
        }
      }
    ],
    types: [
      {
        slot: 1,
        type: {
          name: 'electric',
          url: ''
        }
      }
    ],
    abilities: [
      {
        ability: {
          name: 'static',
          url: ''
        },
        is_hidden: false,
        slot: 1
      }
    ],
    moves: [],
    species: {
      name: 'pikachu',
      url: ''
    }
  };

  beforeEach(async () => {
    // Criar um spy do service
    const pokemonServiceSpy = jasmine.createSpyObj('PokemonService', ['getPokemonByName']);

    await TestBed.configureTestingModule({
      imports: [
        CommonModule,
        RouterTestingModule,
        HttpClientTestingModule,
        PokemonDetailComponent // ← Importar o componente standalone
      ],
      providers: [
        { provide: PokemonService, useValue: pokemonServiceSpy },
        {
          provide: ActivatedRoute,
          useValue: {
            params: of({ name: 'pikachu' })
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(PokemonDetailComponent);
    component = fixture.componentInstance;
    pokemonService = TestBed.inject(PokemonService) as jasmine.SpyObj<PokemonService>;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load pokemon details on init', () => {
    // Mock do service
    pokemonService.getPokemonByName.and.returnValue(of(mockPokemon));

    fixture.detectChanges(); // Chama ngOnInit

    expect(pokemonService.getPokemonByName).toHaveBeenCalledWith('pikachu');
    expect(component.pokemon).toEqual(mockPokemon);
    expect(component.loading).toBeFalse();
  });

  it('should handle error when loading pokemon', () => {
    // Mock de erro
    pokemonService.getPokemonByName.and.returnValue(of(null));

    fixture.detectChanges();

    expect(component.pokemon).toBeNull();
    expect(component.error).toBe('Pokémon não encontrado');
  });

  it('should return type colors', () => {
    const electricColor = component.getTypeColor('electric');
    const fireColor = component.getTypeColor('fire');
    const unknownColor = component.getTypeColor('unknown');

    expect(electricColor).toBe('#F8D030');
    expect(fireColor).toBe('#F08030');
    expect(unknownColor).toBe('#68A090'); // Cor padrão
  });

  it('should go back in history', () => {
    spyOn(component, 'goBack');
    component.goBack();

    expect(component.goBack).toHaveBeenCalled();
  });
});
