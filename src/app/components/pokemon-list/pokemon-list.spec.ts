import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PokemonListComponent } from './pokemon-list';
import { RouterTestingModule } from '@angular/router/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { CommonModule } from '@angular/common';
import { of } from 'rxjs';
import { PokemonService } from '../../services/pokemon'; // ← Nome correto
import { PokemonListResponse, PokemonListItem } from '../../models/pokemon.model';

describe('PokemonListComponent', () => {
  let component: PokemonListComponent;
  let fixture: ComponentFixture<PokemonListComponent>;
  let pokemonService: jasmine.SpyObj<PokemonService>;

  const mockPokemonList: PokemonListResponse = {
    count: 100,
    next: null,
    previous: null,
    results: [
      { name: 'pikachu', url: 'https://pokeapi.co/api/v2/pokemon/25/' },
      { name: 'charizard', url: 'https://pokeapi.co/api/v2/pokemon/6/' },
      { name: 'bulbasaur', url: 'https://pokeapi.co/api/v2/pokemon/1/' }
    ]
  };

  beforeEach(async () => {
    // Criar um spy do service
    const pokemonServiceSpy = jasmine.createSpyObj('PokemonService', ['getPokemons']);

    await TestBed.configureTestingModule({
      imports: [
        CommonModule,
        RouterTestingModule,
        HttpClientTestingModule,
        PokemonListComponent // ← Importar o componente standalone
      ],
      providers: [
        { provide: PokemonService, useValue: pokemonServiceSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(PokemonListComponent);
    component = fixture.componentInstance;
    pokemonService = TestBed.inject(PokemonService) as jasmine.SpyObj<PokemonService>;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load pokemons on init', () => {
    // Mock do service
    pokemonService.getPokemons.and.returnValue(of(mockPokemonList));

    fixture.detectChanges(); // Chama ngOnInit

    expect(pokemonService.getPokemons).toHaveBeenCalledWith(100);
    expect(component.allPokemons.length).toBe(3);
    expect(component.filteredPokemons.length).toBe(3);
    expect(component.loading).toBeFalse();
  });

  it('should filter pokemons based on search term', () => {
    // Configurar dados iniciais
    component.allPokemons = mockPokemonList.results;
    component.filteredPokemons = mockPokemonList.results;

    // Testar filtro
    component.searchTerm = 'pika';
    component.filterPokemons();

    expect(component.filteredPokemons.length).toBe(1);
    expect(component.filteredPokemons[0].name).toBe('pikachu');

    // Testar filtro vazio
    component.searchTerm = '';
    component.filterPokemons();
    expect(component.filteredPokemons.length).toBe(3);
  });

  it('should get pokemon id from url', () => {
    const pokemon: PokemonListItem = { name: 'pikachu', url: 'https://pokeapi.co/api/v2/pokemon/25/' };
    const id = component.getPokemonId(pokemon);

    expect(id).toBe('25');
  });

  it('should return default value for invalid url', () => {
    const pokemon: PokemonListItem = { name: 'invalid', url: 'invalid-url' };
    const id = component.getPokemonId(pokemon);

    expect(id).toBe('???');
  });

  it('should handle error when loading pokemons', () => {
    // Mock de erro
    pokemonService.getPokemons.and.returnValue(of({
      count: 0,
      next: null,
      previous: null,
      results: []
    }));

    fixture.detectChanges();

    expect(component.allPokemons.length).toBe(0);
    expect(component.filteredPokemons.length).toBe(0);
  });

  it('should not filter when search term is empty', () => {
    component.allPokemons = mockPokemonList.results;
    component.filteredPokemons = [];

    component.searchTerm = '   ';
    component.filterPokemons();

    expect(component.filteredPokemons.length).toBe(3);
  });
});
