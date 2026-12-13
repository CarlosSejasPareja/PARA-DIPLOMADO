import { AfterViewInit, Component, ElementRef, EventEmitter, Input, OnChanges, OnDestroy, Output } from '@angular/core';
import * as L from 'leaflet';

export interface Coordenadas { lat: number; lng: number }

@Component({
  selector: 'app-mapa',
  standalone: true,
  template: '',
  styles: [':host { display:block; width:100%; min-width: min(250px, 70vw); height:360px; isolation:isolate; }']
})
export class MapaComponent implements AfterViewInit, OnChanges, OnDestroy {
  @Input() center!: Coordenadas;
  @Input() zoom = 15;
  @Input() editable = false;
  @Input() punto?: Coordenadas;
  @Output() seleccionar = new EventEmitter<Coordenadas>();
  private mapa?: L.Map;
  private marca?: L.CircleMarker;
  private observador?: ResizeObserver;

  constructor(private host: ElementRef<HTMLElement>) {}

  ngAfterViewInit() {
    const elemento = this.host.nativeElement;
    const mapa = this.mapa = L.map(elemento);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(mapa);
    mapa.on('click', e => {
      if (!this.editable) return;
      const {lat, lng} = e.latlng.wrap();
      this.seleccionar.emit({lat: +lat.toFixed(6), lng: +lng.toFixed(6)});
    });
    this.observador = new ResizeObserver(() => mapa.invalidateSize());
    this.observador.observe(elemento);
    this.actualizar(true);
  }

  ngOnChanges(cambios: import('@angular/core').SimpleChanges) {
    this.actualizar(!!cambios['center'] || !!cambios['zoom']);
  }

  private actualizar(centrar: boolean) {
    if (!this.mapa) return;
    if (centrar) this.mapa.setView(this.center, this.zoom);
    this.marca?.remove();
    const punto = this.editable ? this.punto : this.center;
    if (!punto || (this.editable && !punto.lat && !punto.lng)) return;
    this.marca = this.editable
      ? L.circleMarker(punto, {radius: 9, color: 'white', fillColor: '#c51c30', fillOpacity: 1})
      : L.circle(punto, {radius: 50, color: '#cc1826', fillOpacity: 0.35});
    this.marca.addTo(this.mapa);
  }

  ngOnDestroy() {
    this.observador?.disconnect();
    this.mapa?.remove();
  }
}
