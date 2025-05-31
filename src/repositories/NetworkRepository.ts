import { AppDataSource } from "@database";
import { Repository, UpdateResult } from "typeorm";
import { NetworkDAO } from "@dao/NetworkDAO";
import { GatewayDAO } from "@dao/GatewayDAO";
import { findOrThrowNotFound, throwConflictIfFound } from "@utils";

export class NetworkRepository {
    private repo: Repository<NetworkDAO>;
    
    constructor() {
        this.repo = AppDataSource.getRepository(NetworkDAO);
    }
    
    async getAllNetworks(): Promise<NetworkDAO[]> {
        return  await this.repo.find({ relations: { gateways: { sensors: true } } });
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
    

    async deleteNetwork(code: string): Promise<void> {
        await this.repo.remove(await this.getNetwork(code));
    }


    // chi controlla se il network esiste e quali parametri sono nulli?
    async updateNetwork(
        oldCode: string,
        newCode: string,
        name: string,
        description: string
      ): Promise<UpdateResult> {
        if (newCode && newCode !== oldCode) {
          throwConflictIfFound(
              await this.repo.find({ where: { code: newCode } }),
              () => true,
              `Network with code '${newCode}' already exists`
          );
      }

      return await this.repo.update(
          { code: oldCode },
          {
            code: newCode,
            name: name,
            description: description
          }
        );
      }
    
    

    async throwIfNetworkExists(code: string): Promise<void> {
        throwConflictIfFound(
          await this.repo.find({ where: { code } }),
          () => true,
          `Network with code '${code}' already exists`
        );
      }
}