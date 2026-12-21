class persona {
    constructor(nombre, salud){
        this.nombre = nombre;
        this.salud = salud;
    }
}

class paolo extends persona {
    constructor(nombre, salud, fuerza) {
        super(nombre, salud);
        this.fuerza = fuerza;
        
    }atacar(objetivo) {
        objetivo.recibirDaño(this.fuerza);
    }

    gritar(){
        console.log("QUE PUERETE");

    }
}




class juanba extends persona {
    constructor(nombre, salud) {
        
        super(nombre, salud);
    }recibirDaño(cantidad) {
            this.salud = this.salud - cantidad;
        }

}


const personajePaolo = new paolo("Paolo", 100, 20);
const personajeJuanba = new juanba("Juanba", 100);

console.log("Salud inicial:", personajeJuanba.salud);

personajePaolo.gritar();
personajePaolo.atacar(personajeJuanba);
personajePaolo.atacar(personajeJuanba);
personajePaolo.atacar(personajeJuanba);

console.log("Salud restante:", personajeJuanba.salud);