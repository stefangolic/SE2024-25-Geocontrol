import { AppDataSource } from "@database";
import { Repository } from "typeorm";
import { NetworkDAO } from "@dao/NetworkDAO";
import { GatewayDAO } from "@dao/GatewayDAO";
import { findOrThrowNotFound, throwConflictIfFound } from "@utils";

export class NetworkRepository {
    private repo: Repository<NetworkDAO>;
    
    constructor() {
        this.repo = AppDataSource.getRepository(NetworkDAO);
    }
    
    getAllNetworks(): Promise<NetworkDAO[]> {
        return this.repo.find({ relations: { gateways: { sensors: true } } });
    }
    
    async createNetwork( code: string, name: string, description: string): Promise<NetworkDAO> {
        throwConflictIfFound(
          await this.repo.find({ where: { code } }),
          () => true,
          `Network with code '${code}' already exists`
        );
      
        const network = new NetworkDAO();
        network.code = code;
        network.name = name ? name : null;
        network.description = description ? description : null;
      
        
      
        return this.repo.save(network); 
      }
      
    
    async getNetwork(code: string): Promise<NetworkDAO> {
        return findOrThrowNotFound(
        await this.repo.find({ where: { code: code }, relations: { gateways: { sensors: true } } }),
        () => true,
        `Network with code '${code}' not found`
        );
    }
    
    // chi controlla se il network esiste e quali parametri sono nulli?
    async updateNetwork(code: string, newCode: string, newName: string, newDescription: string): Promise<void> {
        const network = await this.getNetwork(code);
        
        if (newCode){
            throwConflictIfFound(
                await this.repo.find({ where: { code: newCode } }),
                () => true,
                `Network with code '${newCode}' already exists`
            );
        }

        await this.deleteNetwork(code);
        network.code = newCode ? newCode : network.code;
        network.name = newName ? newName : network.name;
        network.description = newDescription ? newDescription : network.description;
    
        await this.repo.save(network);
    }
    
    // chi controlla se il network esiste?
    async deleteNetwork(code: string): Promise<void> {
        await this.repo.remove(await this.getNetwork(code));
    }
}