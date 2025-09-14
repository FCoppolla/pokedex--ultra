import { Pokemon, } from './../../models/pokemon.model';
import { Component, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatInputModule } from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import { PokemonListItem } from './../../models/pokemon.model'
@Component({
  selector: 'app-search-bar',
  standalone: true, // ← AGORA É STANDALONE!
  imports: [
    CommonModule,
    MatInputModule,
    FormsModule // ← Importante para two-way data binding
  ],
  templateUrl: './search-bar.html',
  styleUrls: ['./search-bar.scss']
})
export class SearchBarComponent {
  @Output() searchEvent = new EventEmitter<string>();
  searchTerm: string = '';

  onSearchInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchTerm = input.value;
    this.searchEvent.emit(this.searchTerm);
  }

  // Alternativa: se quiser usar two-way binding
  onSearchChange(): void {
    this.searchEvent.emit(this.searchTerm);
  }
}
