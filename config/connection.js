// SIMULADOR DE MONGODB MEJORADO
console.log("¡Cargando simulador local de MongoDB para saltar bloqueos de Windows!");

const mockCollection = {
    find: () => ({
        toArray: async () => global.mockData || []
    }),
    findOne: async (query) => {
        const data = global.mockData || [];
        return data.find(p => Number(p.consecutivo) === Number(query.consecutivo)) || null;
    },
    insertOne: async (doc) => {
        if (!global.mockData) global.mockData = [];
        global.mockData.push(doc);
        return { acknowledged: true, insertedId: doc.consecutivo };
    },
    updateOne: async (query, update) => {
        const data = global.mockData || [];
        const index = data.findIndex(p => Number(p.consecutivo) === Number(query.consecutivo));
        if (index === -1) return { matchedCount: 0 };
        data[index] = { ...data[index], ...update.$set };
        return { matchedCount: 1 };
    },
    // Aquí obligamos a comparar ambos como números para que no falle
    deleteOne: async (query) => {
        const data = global.mockData || [];
        const index = data.findIndex(p => Number(p.consecutivo) === Number(query.consecutivo));
        if (index === -1) return { deletedCount: 0 };
        data.splice(index, 1); // Lo saca del arreglo
        return { deletedCount: 1 };
    }
};

const client = {
    connect: async () => {
        global.mockData = [
            { consecutivo: 1, nombre: "Esmalte Semipermanente", precio: 15000 },
            { consecutivo: 2, nombre: "Aceite de Cutícula", precio: 8000 }
        ];
        return true;
    },
    db: () => ({
        collection: () => mockCollection
    })
};

module.exports = client;