'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Upload, FileText } from 'lucide-react';

export default function DocumentosPage() {
  return (
    <div className="page-shell space-y-7">
      <div className="page-header flex items-end justify-between gap-4">
        <div>
          <span className="eyebrow">Archivo inteligente</span>
          <h1 className="font-display text-3xl font-semibold tracking-tight">Documentos</h1>
          <p className="text-muted-foreground">Gestión documental por expediente</p>
        </div>
        <Button><Upload className="mr-2 h-4 w-4" />Subir Documento</Button>
      </div>
      <Card className="overflow-hidden">
        <CardHeader className="border-b border-border/60">
          <CardTitle>Archivos del Estudio</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="empty-state">
            <div className="text-center">
              <FileText className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">Arrastre archivos aquí o use el botón de subida</p>
              <p className="text-xs text-muted-foreground mt-2">PDF, DOCX, imágenes admitidas</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
