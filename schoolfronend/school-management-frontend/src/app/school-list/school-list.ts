import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { SchoolService } from '../services/school';
import { School } from '../models/school';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-school-list',
  templateUrl: './school-list.html',
  imports: [CommonModule, HttpClientModule, RouterModule],
  styleUrls: ['./school-list.css']
})
export class SchoolList implements OnInit {
  schools: School[] = [];
  loading = false;
  error: string | null = null;

  constructor(
    private schoolService: SchoolService, 
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadSchools();
  }

  loadSchools(): void {
    this.loading = true;
    this.error = null;
        
    this.schoolService.getAllSchools().subscribe({
      next: (schools) => {
        // Le service fait déjà la conversion, pas besoin de refaire
        this.schools = schools;
        
        console.log('📋 Écoles chargées:', this.schools.length);
        this.schools.forEach((school, index) => {
          console.log(`École ${index}: ${school.nomEcoleFr}`);
           console.log(`- signature: ${school.signature ? '✅ Présent' : '❌ Absent'}`);

          console.log(`- LogoFr: ${school.logoFr ? '✅ Présent' : '❌ Absent'}`);
          console.log(`- LogoAr: ${school.logoAr ? '✅ Présent' : '❌ Absent'}`);
        });
        
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.error = err.message || 'Erreur lors du chargement des écoles';
        this.loading = false;
        this.schools = [];
        console.error('❌ Erreur chargement écoles:', err);
        this.cdr.detectChanges();
      }
    });
  }

  editSchool(nomEcoleFr: string): void {
    this.router.navigate(['/edit', nomEcoleFr]);
  }

  deleteSchool(nomEcoleFr: string): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette école ?')) {
      this.schoolService.deleteSchool(nomEcoleFr).subscribe({
        next: () => {
          console.log('✅ École supprimée:', nomEcoleFr);
          this.loadSchools();
        },
        error: (err) => {
          this.error = err.message;
          console.error('❌ Erreur suppression:', err);
          this.cdr.detectChanges();
        }
      });
    }
  }

  trackByNom(index: number, school: School): string {
    return school.nomEcoleFr;
  }
}