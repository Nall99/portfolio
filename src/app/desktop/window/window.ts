import { Component, computed, inject, input, signal, afterNextRender } from '@angular/core';
import { DragDropModule, CdkDragEnd } from '@angular/cdk/drag-drop';
import { WindowService } from '../../core/services/window-service';
import { AppWindow } from '../../core/models/window-model';
import { IconGlyph } from '../../shared/icon-glyph/icon-glyph';

@Component({
  imports: [DragDropModule, IconGlyph],
  selector: 'app-window',
  styleUrl: './window.css',
  templateUrl: './window.html',
})
export class Window {
  private windowService = inject(WindowService);

  win = input.required<AppWindow>();
  isActive = computed(() => this.windowService.activeWindowId() === this.win().id);

  protected mounted = signal(false);

  constructor() {
    afterNextRender(() => {
      const surface = document.querySelector('.desktop-surface');
      if (surface) {
        const current = this.win();
        const width = Math.min(current.size.width, surface.clientWidth - 24);
        const height = Math.min(current.size.height, surface.clientHeight - 20);
        this.windowService.move(current.id, {
          x: Math.max(0, Math.min(current.position.x, surface.clientWidth - width - 8)),
          y: Math.max(0, Math.min(current.position.y, surface.clientHeight - height - 8)),
        });
      }
      this.mounted.set(true);
    });
  }

  onFocus(): void {
    this.windowService.focus(this.win().id);
  }

  onDragEnded(event: CdkDragEnd): void {
    const pos = event.source.getFreeDragPosition();
    this.windowService.move(this.win().id, { x: pos.x, y: pos.y });
  }

  minimize(event: MouseEvent): void {
    event.stopPropagation();
    this.windowService.minimize(this.win().id);
  }

  close(event: MouseEvent): void {
    event.stopPropagation();
    this.windowService.close(this.win().id);
  }
}
