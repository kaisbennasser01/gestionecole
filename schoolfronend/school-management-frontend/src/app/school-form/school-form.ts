
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { SchoolService } from '../services/school';
import { School } from '../models/school';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { Director } from '../models/director';
import { ChangeDetectorRef } from '@angular/core';

import { FormsModule, NgForm,ReactiveFormsModule } from '@angular/forms';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-school-form',
  imports: [CommonModule, FormsModule, HttpClientModule,ReactiveFormsModule,RouterModule],
  templateUrl: './school-form.html',
  styleUrls: ['./school-form.css']
})
export class SchoolForm implements OnInit {
  schoolForm: FormGroup;
  loading = false;
  error: string | null = null;
  isEditMode = false; // 🔧 Variable pour déterminer le mode
  schoolToEdit: string | null = null; // 🔧 École à modifier
  
  // Variables pour les fichiers
    selectedsignature: File | null = null;
  previewsignature: string | null = null;

  selectedLogoFr: File | null = null;
  selectedLogoAr: File | null = null;
  previewLogoFr: string | null = null;
  previewLogoAr: string | null = null;

  constructor(
    private fb: FormBuilder,
    private schoolService: SchoolService,
    public router: Router,
    private route: ActivatedRoute ,
      private cdRef: ChangeDetectorRef 

  ) {
    this.schoolForm = this.fb.group({
      nomEcoleFr: ['', Validators.required],
      nomEcoleAr: [''],
      adresseFr: [''],
      adresseAr: [''],
      villeFr: [''],
      villeAr: [''],
      codePostal: [''],
      dependanceFr: [''],
      dependanceAr: [''],
      delegationFr: [''],
      delegationAr: [''],
      telecole: [''],
      email: ['', [Validators.email]], 

      fax: [''],
      directors: this.fb.array([])
    });
  }

  ngOnInit(): void {
    // 🔧 Détection du mode d'édition via l'URL
    this.route.params.subscribe(params => {
      if (params['nomEcoleFr']) {
        this.isEditMode = true;
        this.schoolToEdit = params['nomEcoleFr'];
        this.loadSchoolForEdit();
      } else {
        this.isEditMode = false;
      }
    });
  }

  // 🔧 Charger les données de l'école pour modification
  loadSchoolForEdit(): void {
    if (!this.schoolToEdit) return;

    this.loading = true;
    this.error = null;
    
    console.log('🔄 Début du chargement pour:', this.schoolToEdit);
    
    this.schoolService.getSchoolByName(this.schoolToEdit).subscribe({
      next: (school: School) => {
        console.log('🏫 École chargée pour édition:', school);
        
        // 🔧 Utiliser setTimeout pour s'assurer que le formulaire est prêt
        setTimeout(() => {
          // Remplir le formulaire avec les données existantes
          this.schoolForm.patchValue({
            nomEcoleFr: school.nomEcoleFr || '',
            nomEcoleAr: school.nomEcoleAr || '',
            adresseFr: school.adresseFr || '',
            adresseAr: school.adresseAr || '',
            villeFr: school.villeFr || '',
            villeAr: school.villeAr || '',
            codePostal: school.codePostal || '',
            dependanceFr: school.dependanceFr || '',
            dependanceAr: school.dependanceAr || '',
            delegationFr: school.delegationFr || '',
            delegationAr: school.delegationAr || '',
            telecole: school.telecole || '',
              email: school.email || '', 

            fax: school.fax || ''
          });
          
          console.log('📝 Formulaire rempli avec:', this.schoolForm.value);

          // Gérer les logos existants
          if (school.logoFr) {
            this.previewLogoFr = school.logoFr;
            console.log('🖼️ Logo FR défini');
          }
          if (school.signature) {
            this.previewsignature = school.signature;
            console.log('🖼️ signature défini');
          }
          if (school.logoAr) {
            this.previewLogoAr = school.logoAr;
            console.log('🖼️ Logo AR défini');
          }

          // 🔧 Gérer les directeurs existants - Version corrigée
          const directorsArray = this.directors;
          
          // Vider complètement le FormArray
          while (directorsArray.length !== 0) {
            directorsArray.removeAt(0);
          }
          
          // Ajouter les directeurs existants
          if (school.directors && school.directors.length > 0) {
            console.log('👔 Ajout des directeurs:', school.directors);
            school.directors.forEach((director, index) => {
              console.log(`👔 Directeur ${index}:`, director);
              const directorForm = this.fb.group({
                nomFr: [director.nomFr || ''],
                nomAr: [director.nomAr || ''],
                phone: [director.phone || '']
              });
              directorsArray.push(directorForm);
            });
          } else {
            console.log('👔 Aucun directeur trouvé');
          }
          
          console.log('👔 FormArray directeurs final:', directorsArray.value);
          
          // Forcer la détection des changements
          this.schoolForm.updateValueAndValidity();
          
          this.loading = false;
          this.cdRef.detectChanges(); // ✅ Forcer Angular à détecter la mise à jour

          console.log('✅ Chargement terminé, loading = false');
          
        }, 100); // Petit délai pour s'assurer que tout est prêt
      },
      error: (err) => {
        console.error('❌ Erreur lors du chargement de l\'école:', err);
        this.error = 'École introuvable';
        this.loading = false;
      }
    });
  }

  // Gestion du fichier Logo FR
  onLogoFrSelected(event: any): void {
    const file = event.target.files[0];
    console.log('🖼️ LogoFr sélectionné:', file);
    
    if (file) {
      this.selectedLogoFr = file;
      console.log('📁 Fichier LogoFr:', {
        name: file.name,
        size: file.size,
        type: file.type
      });

      // Créer un aperçu
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.previewLogoFr = e.target.result;
        console.log('👁️ Aperçu LogoFr créé');
      };
      reader.readAsDataURL(file);
    } else {
      this.selectedLogoFr = null;
      this.previewLogoFr = null;
      console.log('❌ Aucun fichier LogoFr sélectionné');
    }
  }
  onsignatureSelected(event: any): void {
    const file = event.target.files[0];
    console.log('🖼️ signature sélectionné:', file);
    
    if (file) {
      this.selectedsignature = file;
      console.log('📁 Fichier signature:', {
        name: file.name,
        size: file.size,
        type: file.type
      });

      // Créer un aperçu
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.previewsignature = e.target.result;
        console.log('👁️ Aperçu signature créé');
      };
      reader.readAsDataURL(file);
    } else {
      this.selectedsignature = null;
      this.previewsignature = null;
      console.log('❌ Aucun fichier signature sélectionné');
    }
  }

  // Gestion du fichier Logo AR
  onLogoArSelected(event: any): void {
    const file = event.target.files[0];
    console.log('🖼️ LogoAr sélectionné:', file);
    
    if (file) {
      this.selectedLogoAr = file;
      console.log('📁 Fichier LogoAr:', {
        name: file.name,
        size: file.size,
        type: file.type
      });

      // Créer un aperçu
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.previewLogoAr = e.target.result;
        console.log('👁️ Aperçu LogoAr créé');
      };
      reader.readAsDataURL(file);
    } else {
      this.selectedLogoAr = null;
      this.previewLogoAr = null;
      console.log('❌ Aucun fichier LogoAr sélectionné');
    }
  }

  // 🔧 Soumission du formulaire (ajout OU édition)
  onSubmit(): void {
    if (this.schoolForm.valid) {
      this.loading = true;
      this.error = null;

      const schoolData = this.schoolForm.value;
      console.log('📋 Données du formulaire:', schoolData);
      console.log('🖼️ Fichiers à envoyer:', {
         signature: this.selectedsignature? `${this.selectedsignature.name} (${this.selectedsignature.size} bytes)` : 'Aucun',

        logoFr: this.selectedLogoFr ? `${this.selectedLogoFr.name} (${this.selectedLogoFr.size} bytes)` : 'Aucun',
        logoAr: this.selectedLogoAr ? `${this.selectedLogoAr.name} (${this.selectedLogoAr.size} bytes)` : 'Aucun'
      });

      if (this.isEditMode && this.schoolToEdit) {
        // 🔧 MODE ÉDITION
        this.schoolService.updateSchool(
          this.schoolToEdit,
          schoolData,
           this.selectedsignature || undefined,
 
          this.selectedLogoFr || undefined,
          this.selectedLogoAr || undefined
        ).subscribe({
          next: (response) => {
            console.log('✅ École modifiée avec succès:', response);
            this.router.navigate(['/schools']);
          },
          error: (err) => {
            console.error('❌ Erreur lors de la modification:', err);
            this.error = err.message;
            this.loading = false;
          }
        });
      } else {
        // 🔧 MODE AJOUT
        this.schoolService.addSchool(
          schoolData, 
          this.selectedsignature || undefined,

          this.selectedLogoFr || undefined,
          this.selectedLogoAr || undefined
        ).subscribe({
          next: (response) => {
            console.log('✅ École créée avec succès:', response);
            this.router.navigate(['/schools']);
          },
          error: (err) => {
            console.error('❌ Erreur lors de l\'ajout:', err);
            this.error = err.message;
            this.loading = false;
          }
        });
      }
    } else {
      console.log('❌ Formulaire invalide');
      this.markFormGroupTouched(this.schoolForm);
    }
  }

  // Gestion des directeurs (FormArray)
  get directors(): FormArray {
    return this.schoolForm.get('directors') as FormArray;
  }

  addDirector(): void {
    const directorForm = this.fb.group({
      nomFr: [''],
      nomAr: [''],
      phone: ['']
    });
    this.directors.push(directorForm);
  }

  removeDirector(index: number): void {
    this.directors.removeAt(index);
  }

  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(field => {
      const control = formGroup.get(field);
      control?.markAsTouched({ onlySelf: true });
    });
  }
}