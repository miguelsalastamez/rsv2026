# Documento de Reglas de Negocio: CRM-market place -RESERVAS.EVENTS

Este documento resume la lógica interna y las reglas de operación descubiertas en el código fuente del sistema (VB6). Este análisis es fundamental para entender cómo opera la empresa y qué procesos deben ser replicados o mejorados en una futura modernización.

## 1. Módulo CRM y Flujo de Ventas

El sistema gestiona el trayecto de un cliente potencial hasta convertirse en un contrato cerrado.

*   **Entidades Principales:**
    *   **Cliente (`CTE`):** Almacena datos personales y fiscales. Soporta múltiples correos electrónicos por registro y vinculación con parejas (novio/novia).
    *   **Evento (`EVO`):** Cada cliente puede tener múltiples eventos. Un evento captura:
        *   Fechas clave: Contacto inicial, firma de contrato y realización del evento.
        *   Logística: Hora de inicio (Civil, Religiosa, Recepción), duración del servicio, número de invitados y salón.
        *   Finanzas: Precio de Lista vs. Precio Real (descuentos concedidos).
    *   **Seguimientos (`SEG`):** Bitácora detallada de llamadas, correos y visitas. Permite clasificar la interacción por "Tipo de Seguimiento".

*   **Regla de Negocio:** Un **Contrato (`CTR`)** solo puede existir si está vinculado a un Evento previamente registrado. La firma del contrato congela el "Precio Real" pactado.

---

## 2. Gestión Financiera y Cobranza

La salud financiera del negocio se basa en la conciliación de lo pactado vs. lo recibido.

*   **Esquema de Pagos:**
    *   **Pagos Programados (`PPC`):** Fechas y montos en que el cliente se comprometió a pagar.
    *   **Pagos Recibidos (`PRC`):** Registro contable del dinero que efectivamente entró a caja.
*   **Gestión de Costos:**
    *   Cada contrato tiene **Costos Programados (`CPP`)** asociados a proveedores. Estos costos se vinculan a **Órdenes de Compra (`COM`)**.
    *   **Regla de Negocio:** El sistema calcula el saldo en tiempo real restando los Pagos Recibidos del total del contrato, alertando si hay rezagos antes de la fecha del evento.

---

## 3. Nómina y Recursos Humanos

El sistema incluye una funcionalidad avanzada para gestionar el personal operativo y administrativo.

*   **Nómina Operativa (`NOP`):** Se genera específicamente por cada Contrato (Evento).
*   **Percepciones y Deducciones:**
    *   Soporta pagos por **Hora Normal**, **Hora Suplente** y **Hora Extra**.
    *   Existe un catálogo de **Puestos** y **Departamentos** para organizar al personal.
*   **Regla de Negocio:** El pago operativo está condicionado a la ejecución exitosa del evento ligado al contrato.

---

## 4. Lógica de Comisiones (Vendedores)

Esta es la parte más compleja del sistema y define los incentivos de la fuerza de ventas.

*   **Metas de Venta:** Las comisiones del vendedor cambian automáticamente al alcanzar un número específico de contratos vendidos en un periodo (`iNumCtrMeta`).
    *   **Tramo A (Antes de Meta):** Porcentaje de comisión estándar.
    *   **Tramo B (Después de Meta):** Porcentaje incrementado como bono por productividad.
*   **Variables por Tipo de Evento:**
    *   Los eventos en **Viernes y Sábado** tienen comisiones distintas a los de **Domingo a Jueves**.
    *   Existen bonos adicionales si el evento es **Foráneo** o si es de **Medio Día**.
*   **Regla de Cobranza:** Una comisión puede configurarse para ser "Acreditada" solo cuando el cliente ha pagado un porcentaje determinado del contrato.

---

## 5. Seguridad y Control

*   **Permisos por Transacción:** El acceso no es binario (entrar/no entrar). Se controla por transacción específica (`TRA`):
    *   Solo ciertos usuarios pueden **Autorizar Compras**.
    *   Solo ciertos perfiles pueden **Eliminar Clientes** o **Eventos**.
    *   Existe un rastro de qué usuario creó cada registro (`UsuarioID`).

---

> [!TIP]
> **Recomendación para Modernización:**
> La lógica de comisiones y la vinculación nómina-contrato es el activo más valioso de este código. Al migrar a una plataforma web, estos algoritmos deben ser portados con prioridad para no afectar el modelo de incentivos de la empresa.
