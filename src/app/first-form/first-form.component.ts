import { Component, OnInit, OnDestroy, ChangeDetectorRef, NgZone } from '@angular/core';
import { Subject, Subscription, takeUntil } from 'rxjs';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-first-form',
  templateUrl: './first-form.component.html',
  styleUrl: './first-form.component.scss'
})
export class FirstFormComponent {

    title = 'test-management-mfe';
    testUser: any;
    users: any[] = [];
    currentTheme = 'light';
    MessageFromHost: any = null;
    userInfo: any = {};
    loading = false;
    private subscriptions: Subscription[] = [];
    private messageBus: any;
    private destroy$ = new Subject<void>();
    public isEdit: boolean = false;
    public errorMsg:any;
    public updatedValue :any = {firstName:"Jason",lastName:"Gillespie",gender:"Male",dob:"2025-10-22"};
    public notUpdated: boolean = true;
    public storedData:any;
    myForm: FormGroup;
  
  
    constructor(
      private cdr: ChangeDetectorRef,
      private ngZone: NgZone,
      private fb: FormBuilder,
      private apiService: ApiService
    ) {
      this.myForm = this.fb.group({
        firstName: ['', Validators.required],
        lastName: ['', Validators.required],
        gender: ['', Validators.required],
        dob: ['', Validators.required]
      });
    }
  
    ngOnInit() {
      this.messageBus = (window as any).messageBus;
      
      if (this.messageBus) {
        this.setupMessageBusListeners();
        this.loadInitialData();
        this.cdr.detectChanges();
        // Notify host that MFE is loaded
        this.messageBus.emit('MFE_LOADED', {
          component: 'TestManagement',
          version: '2.0.0'
        }, 'mfe');
        setTimeout(() => {
          console.log('this.testUser',this.testUser)
      }, 500);
      } else {
        console.error('MessageBus not available');
      }
    }
  
    private setupMessageBusListeners() {
      // Listen for host messages
      const hostMessagesSubscription = this.messageBus.on('HOST_MESSAGE').subscribe((event: any) => {
        console.log('Received message from host:', event.payload);
        this.MessageFromHost = event.payload;
        this.cdr.detectChanges();
      });
  
      // Listen for state changes
      const stateSubscription = this.messageBus.getState().subscribe((state: any) => {
        this.userInfo = state.userInfo || {};
        this.currentTheme = state.theme || 'light';
        this.cdr.detectChanges();
      });
  
      // Listen for data responses
      const dataResponseSubscription = this.messageBus.on('DATA_RESPONSE').subscribe((event: any) => {
        console.log('event---', event)
        console.log('newItem:' + event.payload.requestId)
        if (event.payload.requestId === 'user-list') {
          this.users = event.payload.data.users;
          this.loading = false;
          this.cdr.detectChanges();
        } else {
          this.testUser = event.payload.data;
          this.loading = false;
          this.getUserDataFromAPI();
          this.cdr.detectChanges();
        }
        this.cdr.detectChanges();
      });
  
      this.subscriptions.push(hostMessagesSubscription, stateSubscription, dataResponseSubscription);
    }
  
    private loadInitialData() {
      // Get current state
      const currentState = this.messageBus.getCurrentState();
      this.userInfo = currentState.userInfo || {};
      this.currentTheme = currentState.theme || 'light';
  
      // Request user data from host
      this.requestUserData();
      this.cdr.detectChanges();
    }
  
    requestUserData() {
      this.loading = false;
      this.messageBus.emit('REQUEST_DATA', {
        requestId: 'test-user-list',
        type: 'test-users'
      }, 'mfe');
      this.cdr.detectChanges();
    }
  
  onSubmit() {
    if (this.myForm.valid) {
      // Extract form values
      const formValue = this.myForm.value;
  
      // Convert DOB from YYYY-MM-DD → DD/MM/YYYY
      let formattedDOB = formValue.dob;
      if (formattedDOB) {
        const [year, month, day] = formattedDOB.split('-');
        formattedDOB = `${day}/${month}/${year}`;
      }
  
      // Build updated user object
      const updatedUser = {
        ...formValue,
        // dob: formattedDOB
      };
  
      console.log('✅ Form Submitted:', updatedUser);
      // localStorage.setItem('formSubmit', JSON.stringify(updatedUser));
      this.submitForm(this.myForm.value);
      // Notify host about user addition/update
      this.messageBus.emit(
        'TEST_USER_UPDATED',
        { user: updatedUser },
        'mfe'
      );
  
    } else {
      console.warn('⚠️ Please fill all required fields');
    }
  }  
  
   getUserDataFromAPI() {
     const obs$ = this.apiService.getUserData(this.testUser, 'submitForm');
    console.log('Returned from API service:', obs$); // should log "Observable"
    
    obs$
      .subscribe({
        next: (response: any) => {
          console.log('response',response);
          this.storedData = response;
          this.updatedValue = this.storedData;
        },
        error: (error:any) => console.error("Error loading saved form state:", error),
      });
    }
  
    enableEdit() {
      this.isEdit = true;
      if(this.storedData) {
        this.myForm.patchValue({
           firstName: this.storedData.firstName,
           lastName: this.storedData.lastName,
           gender: this.storedData.gender,
           dob: this.storedData.dob
         })
      }
    }
  
  saveFormData(formValue: any) {
    this.errorMsg = null;
    let tempForm = formValue;
    this.apiService
      .saveUserData(tempForm,'submitForm')
      .pipe(
        takeUntil(this.destroy$),
      )
      .subscribe({
        next: (savedData) => {
          console.log('form submitted successfully!', savedData);
          this.isEdit = false;
          this.updatedValue = savedData;
          this.storedData = savedData;
          this.messageBus.emit(
            'API_SUCCESS',
            { user: savedData },
            'mfe'
          );
        },
        error: (error) => {
          this.errorMsg = 'API Failed. Please try again';
          console.error("Error submitting form:", error);
          this.messageBus.emit(
            'API_FAILURE',
            { user: null },
            'mfe'
          );
        },
      });
  }
  
  updateFormData(formValue:any) {
    this.errorMsg = null;
     let tempForm = formValue;
      this.apiService
        .updateUserData(tempForm, this.testUser, 'submitForm')
        .pipe(
          takeUntil(this.destroy$),
        )
        .subscribe({
          next: (savedData) => {
            console.log('form submitted successfully!',savedData);
            this.isEdit = false;
            this.updatedValue = savedData;
            this.storedData = savedData;
             this.messageBus.emit(
              'API_SUCCESS',
              { user: savedData },
              'mfe'
            );
  
          },
          error: (error) => {
            console.error("Error submitting form:", error);
             this.errorMsg = 'API Failed. Please try again';
             this.messageBus.emit(
              'API_FAILURE',
              { user: null },
              'mfe'
            );
          },
        });
  }
  
  
   private submitForm(formValue:any): void {
    this.errorMsg = null;
      this.apiService
        .checkIfFormExists('submitForm')
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (response: any) => {
            console.log(response);
            if (response.length > 0) {
              this.updateFormData(formValue);
            } else {
              this.saveFormData(formValue);
            }
          },
          error: (error) => {
            this.errorMsg = 'API Failed. Please try again';
            console.error("Error loading saved form state:", error);
          },
        });
    }
}
