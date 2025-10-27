import { Component, OnInit, OnDestroy, ChangeDetectorRef, NgZone } from '@angular/core';
import { Subject, Subscription, takeUntil } from 'rxjs';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-second-form',
  templateUrl: './second-form.component.html',
  styleUrl: './second-form.component.scss'
})
export class SecondFormComponent {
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
    public updatedValue :any = {address1:"xyz",address2:"abc",city:"bengaluru",state:"Karnataka",country:"India",postalCode:"560078"};
    public notUpdated: boolean = true;
    public storedData:any;
    addressForm: FormGroup;

     constructor(
      private cdr: ChangeDetectorRef,
      private ngZone: NgZone,
      private fb: FormBuilder,
      private apiService: ApiService
    ) {
      this.addressForm = this.fb.group({
        address1: ['', Validators.required],
        address2: ['', Validators.required],
        city: ['', Validators.required],
        state: ['', Validators.required],
        country: ['', Validators.required],
        postalCode: ['', Validators.required],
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
    if (this.addressForm.valid) {
      // Extract form values
      const formValue = this.addressForm.value;
  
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
      this.submitForm(this.addressForm.value);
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
     const obs$ = this.apiService.getUserData(this.testUser, 'addressForm');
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
        this.addressForm.patchValue({
           address1: this.storedData.address1,
           address2: this.storedData.address2,
           city: this.storedData.city,
           state: this.storedData.state,
           country: this.storedData.country,
           postalCode: this.storedData.postalCode,
         });
      }
    }
  
      saveFormData(formValue:any) {
        this.errorMsg = null;
     let tempForm = formValue;
      this.apiService
        .saveUserData(tempForm, 'addressForm')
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
        .updateUserData(tempForm, this.testUser, 'addressForm')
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
        .checkIfFormExists('addressForm')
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
