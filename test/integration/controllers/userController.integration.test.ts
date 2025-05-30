import * as userController from "@controllers/userController";
import { UserDAO } from "@dao/UserDAO";
import { UserType } from "@models/UserType";
import { UserRepository } from "@repositories/UserRepository";

jest.mock("@repositories/UserRepository");

describe("UserController integration", () => {
  it("get User: mapperService integration", async () => {
    const fakeUserDAO: UserDAO = {
      username: "testuser",
      password: "secret",
      type: UserType.Operator
    };

    const expectedDTO = {
      username: fakeUserDAO.username,
      type: fakeUserDAO.type
    };

    (UserRepository as jest.Mock).mockImplementation(() => ({
      getUserByUsername: jest.fn().mockResolvedValue(fakeUserDAO)
    }));

    const result = await userController.getUser("testuser");

    expect(result).toEqual({
      username: expectedDTO.username,
      type: expectedDTO.type
    });
    expect(result).not.toHaveProperty("password");
  });

  it("getAllUsers: should return all users mapped to DTOs", async () => {
    const fakeUsersDAO: UserDAO[] = [
      {
        username: "user1",
        password: "pass1",
        type: UserType.Operator
      },
      {
        username: "user2",
        password: "pass2",
        type: UserType.Admin
      }
    ];

    const expectedDTOs = fakeUsersDAO.map(user => ({
      username: user.username,
      type: user.type
    }));

    (UserRepository as jest.Mock).mockImplementation(() => ({
      getAllUsers: jest.fn().mockResolvedValue(fakeUsersDAO)
    }));

    const result = await userController.getAllUsers();

    expect(result).toEqual(expectedDTOs);
    result.forEach(user => {
      expect(user).not.toHaveProperty("password");
    });
  });

  it("createUser: should create a new user", async () => {
    const mockCreateUser = jest.fn().mockResolvedValue(undefined);
    
    (UserRepository as jest.Mock).mockImplementation(() => ({
      createUser: mockCreateUser
    }));

    const newUser = {
      username: "newuser",
      password: "newpass",
      type: UserType.Operator
    };

    await userController.createUser(newUser);

    expect(mockCreateUser).toHaveBeenCalledWith(
      newUser.username,
      newUser.password,
      newUser.type
    );
  });

  it("deleteUser: should delete an existing user", async () => {
    const mockDeleteUser = jest.fn().mockResolvedValue(undefined);
    
    (UserRepository as jest.Mock).mockImplementation(() => ({
      deleteUser: mockDeleteUser
    }));

    const usernameToDelete = "userToDelete";

    await userController.deleteUser(usernameToDelete);

    expect(mockDeleteUser).toHaveBeenCalledWith(usernameToDelete);
  });
});
