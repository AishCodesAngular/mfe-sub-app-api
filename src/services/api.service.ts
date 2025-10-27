import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable, of } from "rxjs";
import { User } from '../interface/user';


@Injectable({
  providedIn: 'root'
})
export class ApiService {
  public baseURL: string = "https://68e7643710e3f82fbf3eee4f.mockapi.io/api/v1";


  constructor(private _http: HttpClient) {}

 getUserData(id:any,apiName:any): Observable<User | null> {
    return this._http.get<User>(`${this.baseURL}/` + apiName + `/${id}`);
  }

  saveUserData(userData: User,apiName:any): Observable<User> {
    return this._http.post<User>(`${this.baseURL}/` + apiName, userData);
  }

  checkIfFormExists(apiName:any): Observable<User | null> {
    return this._http.get<User>(`${this.baseURL}/` + apiName);
  }

  updateUserData(userData: User, id:any,apiName:any): Observable<User> {
    return this._http.put<User>(`${this.baseURL}/` + apiName + `/${id}`, userData)
  }
}
