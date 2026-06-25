import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import Konva from 'konva';
import {
  CANVAS_DEFAULT_COLORS,
  CANVAS_DEFAULTS,
  CANVAS_STROKE_WIDTHS,
} from '@overthinking/canvas';
import type { CanvasSession } from '@overthinking/domain';
import { db } from '../../../data-access/local-db/db';

@Component({
  selector: 'app-canvas-editor',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    MatProgressSpinnerModule,
  ],
  template: `
    <div class="canvas-editor">
      <div class="toolbar">
        <div class="toolbar-section">
          <button
            class="tool-btn"
            [class.active]="!eraserMode()"
            (click)="eraserMode.set(false)"
            matTooltip="Draw"
          >
            <mat-icon>edit</mat-icon>
          </button>
          <button
            class="tool-btn"
            [class.active]="eraserMode()"
            (click)="eraserMode.set(true)"
            matTooltip="Eraser"
          >
            <mat-icon>ink_eraser</mat-icon>
          </button>
        </div>

        <div class="toolbar-divider"></div>

        <div class="toolbar-section">
          <span class="toolbar-label">Color</span>
          <div class="color-palette">
            @for (color of colors; track color) {
              <button
                class="color-btn"
                [style.background]="color"
                [class.selected]="selectedColor() === color"
                (click)="selectedColor.set(color)"
                [matTooltip]="color"
              ></button>
            }
          </div>
        </div>

        <div class="toolbar-divider"></div>

        <div class="toolbar-section">
          <span class="toolbar-label">Stroke</span>
          <div class="stroke-options">
            @for (width of strokeWidths; track width) {
              <button
                class="stroke-btn"
                [class.selected]="selectedStroke() === width"
                (click)="selectedStroke.set(width)"
                [matTooltip]="width + 'px'"
              >
                <span class="stroke-preview" [style.height.px]="Math.min(width, 8)"></span>
              </button>
            }
          </div>
        </div>

        <div class="toolbar-section toolbar-actions">
          <button
            mat-icon-button
            (click)="undo()"
            [disabled]="undoStack().length === 0"
            matTooltip="Undo"
          >
            <mat-icon>undo</mat-icon>
          </button>
          <button
            mat-icon-button
            (click)="redo()"
            [disabled]="redoStack().length === 0"
            matTooltip="Redo"
          >
            <mat-icon>redo</mat-icon>
          </button>
          <button mat-icon-button (click)="exportPng()" matTooltip="Export PNG">
            <mat-icon>download</mat-icon>
          </button>
          <button
            mat-icon-button
            (click)="save()"
            [disabled]="saving()"
            matTooltip="Save"
          >
            @if (saving()) {
              <mat-progress-spinner diameter="20" mode="indeterminate" />
            } @else {
              <mat-icon>save</mat-icon>
            }
          </button>
        </div>
      </div>

      <div class="canvas-context-header">
        <mat-icon class="save-status-icon">{{ savedMessage() ? 'cloud_done' : 'cloud_off' }}</mat-icon>
        <span class="session-name">{{ sessionName() }}</span>
        <span class="save-status-text">{{ savedMessage() ? 'Saved' : 'Unsaved' }}</span>
      </div>

      <div class="canvas-wrapper">
        <div #canvasContainer class="canvas-container"></div>
      </div>
    </div>
  `,
  styles: [
    `
    .canvas-editor {
      display: flex;
      flex-direction: column;
      height: calc(100vh - 112px);
      margin: -24px;
      background: var(--ot-background);
      color: var(--ot-on-surface);
      font-family: var(--ot-font);
    }

    .toolbar {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 8px 16px;
      background: var(--ot-surface);
      border-bottom: 1px solid var(--ot-outline-variant);
      flex-wrap: wrap;
      flex-shrink: 0;
    }

    .toolbar-section {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .toolbar-divider {
      width: 1px;
      height: 20px;
      background: var(--ot-outline-variant);
      flex-shrink: 0;
    }

    .toolbar-label {
      font-size: 11px;
      color: var(--ot-secondary);
      text-transform: uppercase;
      font-weight: 600;
      white-space: nowrap;
    }

    .tool-btn {
      width: 36px;
      height: 36px;
      border-radius: 6px;
      border: 1px solid var(--ot-outline-variant);
      background: var(--ot-surface-container);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--ot-on-surface-variant);
      transition: all 0.2s;
    }

    .tool-btn:hover {
      background: var(--ot-surface-container-high);
      color: var(--ot-on-surface);
    }

    .tool-btn.active {
      background: rgba(124, 58, 237, 0.2);
      border-color: var(--ot-primary);
      color: var(--ot-primary);
    }

    .tool-btn mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }

    .color-palette {
      display: flex;
      gap: 4px;
      flex-wrap: wrap;
    }

    .color-btn {
      width: 22px;
      height: 22px;
      border-radius: 50%;
      border: 2px solid transparent;
      cursor: pointer;
      transition: transform 0.2s;
    }

    .color-btn:hover { transform: scale(1.2); }

    .color-btn.selected {
      border-color: var(--ot-on-surface);
      width: 26px;
      height: 26px;
      box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.3);
    }

    .stroke-options {
      display: flex;
      gap: 4px;
    }

    .stroke-btn {
      width: 32px;
      height: 24px;
      border-radius: 4px;
      border: 1px solid var(--ot-outline-variant);
      background: transparent;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: background 0.2s;
    }

    .stroke-btn:hover, .stroke-btn.selected {
      background: rgba(124, 58, 237, 0.3);
    }

    .stroke-preview {
      display: block;
      width: 18px;
      background: var(--ot-on-surface);
      border-radius: 2px;
    }

    .toolbar-actions {
      margin-left: auto;
    }

    .canvas-context-header {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 8px 16px;
      background: var(--ot-surface);
      border-bottom: 1px solid var(--ot-outline-variant);
      font-size: 13px;
      color: var(--ot-on-surface-variant);
      flex-shrink: 0;
    }

    .save-status-icon {
      font-size: 16px;
      width: 16px;
      height: 16px;
      color: var(--ot-tertiary);
    }

    .session-name {
      font-weight: 600;
      color: var(--ot-on-surface);
    }

    .save-status-text {
      font-size: 12px;
      color: var(--ot-secondary);
    }

    .canvas-wrapper {
      flex: 1;
      overflow: hidden;
      background-color: #050507;
      background-image: radial-gradient(circle, var(--ot-outline-variant) 1px, transparent 1px);
      background-size: 24px 24px;
    }

    .canvas-container {
      width: 100%;
      height: 100%;
      cursor: crosshair;
    }
  `,
  ],
})
export class CanvasEditorComponent implements OnInit, AfterViewInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);

  @ViewChild('canvasContainer') canvasContainerRef!: ElementRef<HTMLDivElement>;

  readonly colors = CANVAS_DEFAULT_COLORS;
  readonly strokeWidths = CANVAS_STROKE_WIDTHS;
  readonly Math = Math;

  readonly selectedColor = signal<string>(CANVAS_DEFAULTS.strokeColor);
  readonly selectedStroke = signal<number>(CANVAS_DEFAULTS.strokeWidth);
  readonly saving = signal(false);
  readonly savedMessage = signal(false);
  readonly eraserMode = signal(false);
  readonly sessionName = signal('Untitled canvas');

  readonly undoStack = signal<Konva.Line[][]>([]);
  readonly redoStack = signal<Konva.Line[][]>([]);

  private stage!: Konva.Stage;
  private layer!: Konva.Layer;
  private currentLine: Konva.Line | null = null;
  private isDrawing = false;
  private sessionId = '';
  private autosaveTimer: ReturnType<typeof setInterval> | null = null;

  ngOnInit(): void {
    this.sessionId = this.route.snapshot.paramMap.get('id') ?? '';
    const nameFromRoute = this.route.snapshot.paramMap.get('name');
    if (nameFromRoute) this.sessionName.set(nameFromRoute);
  }

  ngAfterViewInit(): void {
    this.initKonva();
    this.loadSession();
    this.startAutosave();
  }

  private initKonva(): void {
    const container = this.canvasContainerRef.nativeElement;
    const width = container.clientWidth || CANVAS_DEFAULTS.width;
    const height = container.clientHeight || CANVAS_DEFAULTS.height;

    // Set dark background on the container element
    container.style.backgroundColor = '#050507';

    this.stage = new Konva.Stage({
      container,
      width,
      height,
    });

    this.layer = new Konva.Layer();
    this.stage.add(this.layer);

    this.stage.on('mousedown touchstart', () => {
      if (this.eraserMode()) return;
      this.isDrawing = true;
      const pos = this.stage.getPointerPosition();
      if (!pos) return;

      this.currentLine = new Konva.Line({
        stroke: this.selectedColor(),
        strokeWidth: this.selectedStroke(),
        lineCap: 'round',
        lineJoin: 'round',
        points: [pos.x, pos.y],
        tension: 0.5,
      });

      this.layer.add(this.currentLine);
    });

    this.stage.on('mousemove touchmove', () => {
      const pos = this.stage.getPointerPosition();
      if (!pos) return;

      if (this.eraserMode()) {
        const target = this.layer.getIntersection(pos);
        if (target instanceof Konva.Line) {
          target.destroy();
          this.layer.batchDraw();
        }
        return;
      }

      if (!this.isDrawing || !this.currentLine) return;

      const newPoints = this.currentLine.points().concat([pos.x, pos.y]);
      this.currentLine.points(newPoints);
      this.layer.batchDraw();
    });

    this.stage.on('mouseup touchend', () => {
      if (this.eraserMode()) return;
      if (!this.isDrawing) return;
      this.isDrawing = false;

      if (this.currentLine) {
        const linesSnapshot = this.layer
          .getChildren()
          .filter((c): c is Konva.Line => c instanceof Konva.Line)
          .map((l) => l.clone());

        this.undoStack.update((stack) => [...stack, linesSnapshot]);
        this.redoStack.set([]);
        this.currentLine = null;
      }
    });
  }

  private async loadSession(): Promise<void> {
    if (!this.sessionId) return;
    const session = await db.canvasSessions.get(this.sessionId);
    if (!session || !session.data?.elements?.length) return;

    for (const el of session.data.elements) {
      if (el.type === 'freehand' && el.points) {
        const line = new Konva.Line({
          stroke: el.strokeColor ?? '#000000',
          strokeWidth: el.strokeWidth ?? 2,
          lineCap: 'round',
          lineJoin: 'round',
          points: el.points.flatMap((p) => [p.x, p.y]),
          tension: 0.5,
        });
        this.layer.add(line);
      }
    }
    this.layer.batchDraw();
  }

  undo(): void {
    const stack = this.undoStack();
    if (stack.length === 0) return;

    const currentLines = this.layer
      .getChildren()
      .filter((c): c is Konva.Line => c instanceof Konva.Line)
      .map((l) => l.clone());

    this.redoStack.update((s) => [...s, currentLines]);
    const newStack = [...stack];
    newStack.pop();
    this.undoStack.set(newStack);

    this.layer.destroyChildren();
    if (newStack.length > 0) {
      const snapshot = newStack[newStack.length - 1];
      for (const line of snapshot) {
        this.layer.add(line.clone());
      }
    }
    this.layer.batchDraw();
  }

  redo(): void {
    const redoStack = this.redoStack();
    if (redoStack.length === 0) return;

    const newRedoStack = [...redoStack];
    const next = newRedoStack.pop()!;
    this.redoStack.set(newRedoStack);

    const currentSnapshot = this.layer
      .getChildren()
      .filter((c): c is Konva.Line => c instanceof Konva.Line)
      .map((l) => l.clone());

    this.undoStack.update((s) => [...s, currentSnapshot]);

    this.layer.destroyChildren();
    for (const line of next) {
      this.layer.add(line.clone());
    }
    this.layer.batchDraw();
  }

  exportPng(): void {
    const dataUrl = this.stage.toDataURL({ pixelRatio: 2 });
    const link = document.createElement('a');
    link.download = `canvas-${Date.now()}.png`;
    link.href = dataUrl;
    link.click();
  }

  async save(): Promise<void> {
    if (this.saving() || !this.sessionId) return;

    this.saving.set(true);

    const lines = this.layer
      .getChildren()
      .filter((c): c is Konva.Line => c instanceof Konva.Line);

    const elements = lines.map((line, idx) => ({
      id: `el_${idx}`,
      type: 'freehand' as const,
      x: 0,
      y: 0,
      points: this.chunkPoints(line.points()).map(([x, y]) => ({ x, y })),
      strokeColor: line.stroke() as string,
      strokeWidth: line.strokeWidth() as number,
      createdAt: new Date(),
      updatedAt: new Date(),
    }));

    await db.canvasSessions.update(this.sessionId, {
      data: { width: this.stage.width(), height: this.stage.height(), background: '#050507', elements },
      updatedAt: new Date(),
      syncStatus: 'pending',
    });

    this.saving.set(false);
    this.savedMessage.set(true);
    setTimeout(() => this.savedMessage.set(false), 2000);
  }

  private chunkPoints(flat: number[]): [number, number][] {
    const result: [number, number][] = [];
    for (let i = 0; i < flat.length; i += 2) {
      result.push([flat[i], flat[i + 1]]);
    }
    return result;
  }

  private startAutosave(): void {
    this.autosaveTimer = setInterval(
      () => {
        if (this.sessionId) void this.save();
      },
      CANVAS_DEFAULTS.autosaveIntervalMs,
    );
  }

  ngOnDestroy(): void {
    if (this.autosaveTimer) clearInterval(this.autosaveTimer);
    this.stage?.destroy();
  }
}
