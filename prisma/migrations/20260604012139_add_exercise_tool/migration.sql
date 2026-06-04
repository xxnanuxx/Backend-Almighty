/*
  Warnings:

  - A unique constraint covering the columns `[nombre,herramienta]` on the table `ejercicios` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `herramienta` to the `ejercicios` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "HerramientaEjercicio" AS ENUM ('BARRA', 'MANCUERNAS', 'CORPORAL', 'ELASTICOS', 'MAQUINA', 'POLEA', 'KETTLEBELL', 'BANCO', 'OTRO');

-- AlterTable
ALTER TABLE "ejercicios" ADD COLUMN     "herramienta" "HerramientaEjercicio" NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "ejercicios_nombre_herramienta_key" ON "ejercicios"("nombre", "herramienta");
